"""Offline security regression suite: real SQLite, a frozen clock and stateful pey Fake."""
import hashlib
import hmac
import json
import threading
from concurrent.futures import ThreadPoolExecutor
from datetime import UTC, datetime, timedelta

import pytest
from fastapi.testclient import TestClient

from app.config import Settings, get_settings
from app.db import connect, init_db
from app.main import create_app
from app.routers.orders import get_pey_client
from app.services import push_guard, splits
from app.services.pey import FakePeyClient, PeyError

PHONE = "5512345678"
FIXED = "Negosocios · Pago"


@pytest.fixture
def guard(tmp_path, monkeypatch):
    settings = Settings(database_path=str(tmp_path / "guard.db"), push_hash_secret="offline-hmac-key")
    clock = [datetime(2026, 12, 5, 12, tzinfo=UTC)]
    monkeypatch.setattr(push_guard, "now", lambda: clock[0])
    fake = FakePeyClient()
    app = create_app(web_dist=None)
    app.dependency_overrides[get_settings] = lambda: settings
    app.dependency_overrides[get_pey_client] = lambda: fake
    conn = connect(settings.database_path)
    init_db(conn)
    for bid in ("b1", "b2", "rosa"):
        conn.execute("INSERT INTO businesses (id,name,category,zone) VALUES (?,?,'C','Z')", (bid, bid))
    conn.commit()
    with TestClient(app) as client:
        yield client, conn, fake, settings, clock
    conn.close()


def add_order(g, oid="1", business="b1", status="pending", seconds=600):
    _, conn, _, _, clock = g
    expires = (clock[0] + timedelta(seconds=seconds)).isoformat() if seconds is not None else None
    conn.execute("INSERT INTO orders (id,business_id,amount_cents,concept,status,idempotency_key,codi_qr_id,created_at,expires_at)"
                 " VALUES (?,?,1000,'Tacos',?,?,?, ?,?)",
                 (oid, business, status, oid, "qr-" + oid, clock[0].isoformat(), expires))
    conn.commit()
    return oid


def send(g, oid="1", phone=PHONE, ip="203.0.113.1", prefix=None):
    xff = f"{prefix}, {ip}, 10.0.0.1" if prefix else f"{ip}, 10.0.0.1"
    return g[0].post(f"/api/orders/{oid}/push", json={"phone": phone}, headers={"x-forwarded-for": xff})


def count(g):
    return g[1].execute("SELECT COUNT(*) FROM push_reservations").fetchone()[0]


def seed(g, n, age=0, business="b2", ip="other", phone="other"):
    # Prior accepted attempts, including failed provider calls, spend the same persisted buckets.
    for i in range(n):
        g[1].execute("INSERT INTO push_reservations (order_id,business_id,phone_hash,phone_last4,ip_hash,created_at,live_until)"
                     " VALUES ('old',?,?, '0000',?,?,0)",
                     (business, phone, ip, g[4][0].timestamp() - age))
    g[1].commit()


def test_concurrent_pushes_never_exceed_caps(guard):
    add_order(guard)
    barrier = threading.Barrier(10)

    def run(_):
        barrier.wait()
        return send(guard)

    with ThreadPoolExecutor(max_workers=10) as pool:
        replies = list(pool.map(run, range(10)))
    assert len(guard[2].pushes) == 1
    assert all(r.status_code == 200 for r in replies)
    assert sum(r.json().get("already_sent", False) for r in replies) == 9
    assert count(guard) == 1


def test_push_concept_is_fixed(guard):
    add_order(guard)
    assert send(guard).status_code == 200
    assert guard[2].pushes[0]["concept"] == FIXED


@pytest.mark.parametrize("concept", ["https://evil.mx", "www.evil.mx", "evil.mx/paga", "paga@correo.mx", "folio 123456", "BBVA tacos", "Banamex", "Santander", "Banorte", "HSBC", "Scotiabank", "Banco Azteca", "https:evil", "Tacos"])
def test_qr_concept_is_sanitized(guard, concept):
    response = guard[0].post("/api/orders", json={"business_id": "b1", "amount_cents": 1000, "concept": concept},
                             headers={"idempotency-key": "qr"})
    assert response.status_code == 201
    assert guard[2].requests[0]["concept"] == ("Tacos" if concept == "Tacos" else FIXED)
    assert response.json()["concept"] == concept  # internal order/idempotency semantics stay intact


def test_phone_hash_not_plain(guard):
    add_order(guard)
    assert send(guard).status_code == 200
    row = guard[1].execute("SELECT * FROM push_reservations").fetchone()
    assert row["phone_hash"] == hmac.new(b"offline-hmac-key", PHONE.encode(), hashlib.sha256).hexdigest()
    assert row["phone_last4"] == "5678"


def test_missing_hash_secret_fails_closed(guard):
    guard[3].push_hash_secret = ""
    assert send(guard, "missing", phone="bad").status_code == 503
    assert guard[2].pushes == []


def test_per_number_cap_3_per_hour(guard):
    for i in range(3):
        assert send(guard, add_order(guard, str(i))).status_code == 200
    assert send(guard, add_order(guard, "next")).status_code == 429
    guard[4][0] += timedelta(hours=1)
    assert send(guard, add_order(guard, "later")).status_code == 200
    assert count(guard) == 4


def test_global_cap_hour_and_day(guard):
    add_order(guard)
    # Initialize the schema through a valid attempt; seed the remaining accepted attempts.
    assert send(guard).status_code == 200
    seed(guard, 59)
    r = send(guard, add_order(guard, "hour"), phone="5512340001")
    assert r.status_code == 429 and "QR" in r.json()["detail"]
    guard[4][0] += timedelta(hours=2)
    seed(guard, 240, age=7200)
    assert send(guard, add_order(guard, "day"), phone="5512340002").status_code == 429
    assert count(guard) == 300
    guard[4][0] += timedelta(days=1)
    assert send(guard, add_order(guard, "tomorrow")).status_code == 200


def test_per_ip_cap_30_per_hour(guard):
    guard[3].push_new_business_day = 100
    for i in range(30):
        assert send(guard, add_order(guard, str(i)), phone=f"55{i:08d}").status_code == 200
    # IP admission precedes even a missing order.
    assert send(guard, "missing").status_code == 429
    assert send(guard, add_order(guard, "other"), ip="203.0.113.2").status_code == 200
    assert count(guard) == 31


def test_forged_xff_does_not_change_bucket(guard):
    guard[3].push_per_ip_hour = 1
    assert send(guard, add_order(guard), prefix="1.1.1.1").status_code == 200
    assert send(guard, add_order(guard, "2"), prefix="9.9.9.9").status_code == 429
    assert count(guard) == 1
    # With no trusted proxy hops, ignore the entire untrusted header.
    guard[3].trusted_proxy_hops = 0
    assert send(guard, "2", ip="1.1.1.1").status_code == 200
    assert send(guard, add_order(guard, "3"), ip="9.9.9.9").status_code == 429


def test_new_business_quarantine_10_per_day(guard):
    for i in range(10):
        assert send(guard, add_order(guard, str(i)), phone=f"55{i:08d}").status_code == 200
    assert send(guard, add_order(guard, "blocked"), phone="5599999999").status_code == 429
    # Only an actual paid order releases this business from quarantine.
    add_order(guard, "paid", status="paid")
    assert send(guard, "blocked", phone="5599999999").status_code == 200


def test_rosa_has_own_bucket(guard):
    add_order(guard, "paid", business="rosa", status="paid")
    for i in range(10):
        assert send(guard, add_order(guard, str(i), business="rosa"), phone=f"55{i:08d}").status_code == 200
    assert send(guard, add_order(guard, "blocked", business="rosa"), phone="5599999999").status_code == 429
    assert send(guard, add_order(guard, "separate"), phone="5599999999").status_code == 200


def test_one_live_push_per_order_same_number_returns_status(guard):
    add_order(guard, seconds=None)
    assert send(guard).status_code == 200
    guard[4][0] += timedelta(seconds=30)
    response = send(guard)
    assert response.status_code == 200
    assert response.json() == {"already_sent": True, "seconds_left": 330}
    assert count(guard) == 1
    guard[4][0] += timedelta(seconds=330)
    assert send(guard).json()["sent"] is True
    assert count(guard) == 2


def test_one_live_push_other_number_409(guard):
    add_order(guard)
    assert send(guard).status_code == 200
    response = send(guard, phone="5599999999")
    assert response.status_code == 409
    assert "Alguien ya está pagando" in response.json()["detail"] and "QR" in response.json()["detail"]
    assert count(guard) == 1


def test_push_rejected_under_360s(guard):
    assert send(guard, add_order(guard, seconds=359)).status_code == 409
    assert send(guard, add_order(guard, "boundary", seconds=360)).status_code == 200
    assert count(guard) == 1


def test_push_rejected_when_split_or_not_pending(guard):
    for status in ("paid", "expired", "failed"):
        assert send(guard, add_order(guard, status, status=status)).status_code == 409
    add_order(guard)
    splits.ensure_tables(guard[1])
    guard[1].execute("INSERT INTO order_splits (id,order_id,idx,amount_cents,num_ref,codi_qr_id) VALUES ('part','1',1,1000,'part','part')")
    guard[1].commit()
    assert send(guard).status_code == 409
    assert guard[2].pushes == []


def test_phone_never_in_db_or_logs(guard, caplog):
    add_order(guard)
    assert send(guard).status_code == 200
    assert PHONE not in "\n".join(guard[1].iterdump())
    assert PHONE not in caplog.text
    assert PHONE not in json.dumps(send(guard).json())


def test_rejected_requests_do_not_consume_global_bucket(guard):
    add_order(guard)
    assert send(guard, "missing").status_code == 404
    assert send(guard, phone="bad").status_code == 422
    assert send(guard, add_order(guard, "paid", status="paid")).status_code == 409
    assert count(guard) == 0
    assert send(guard).status_code == 200
    assert send(guard, phone="5599999999").status_code == 409
    assert count(guard) == 1


def test_push_without_expires_at_skips_time_rule(guard):
    assert send(guard, add_order(guard, seconds=None)).status_code == 200
    assert count(guard) == 1


def test_failed_provider_reservation_still_counts(guard):
    class FailingPey(FakePeyClient):
        def create_push(self, *args, **kwargs):
            super().create_push(*args, **kwargs)
            raise PeyError("offline failure")

    fake = FailingPey()
    guard[0].app.dependency_overrides[get_pey_client] = lambda: fake
    guard[3].push_global_hour = 1
    assert send(guard, add_order(guard)).status_code == 502
    assert send(guard, add_order(guard, "2")).status_code == 429
    assert count(guard) == 1 and len(fake.pushes) == 1


def test_cross_order_concurrent_reservations_share_caps(guard):
    guard[3].push_global_hour = 1
    for i in range(10):
        add_order(guard, str(i))
    barrier = threading.Barrier(10)

    def run(i):
        barrier.wait()
        return send(guard, str(i), phone=f"55{i:08d}", ip=f"203.0.113.{i + 1}")

    with ThreadPoolExecutor(max_workers=10) as pool:
        replies = list(pool.map(run, range(10)))
    assert sorted(r.status_code for r in replies) == [200] + [429] * 9
    assert len(guard[2].pushes) == 1 and count(guard) == 1


def test_early_push_webhook_waits_for_transaction_mapping(guard):
    from app.services import payments

    add_order(guard)
    started = threading.Event()
    with ThreadPoolExecutor(max_workers=1) as pool:
        futures = []

        def deliver():
            conn = connect(guard[3].database_path)
            try:
                started.set()
                payments.process_event(conn, "early", {"type": payments.PUSH_EVENT,
                    "transactionId": "fake-pn-1", "amount": 10})
            finally:
                conn.close()

        class EarlyWebhookPey(FakePeyClient):
            def create_push(self, *args, **kwargs):
                result = super().create_push(*args, **kwargs)
                futures.append(pool.submit(deliver))
                assert started.wait(timeout=5)
                return result

        guard[0].app.dependency_overrides[get_pey_client] = lambda: EarlyWebhookPey()
        assert send(guard).status_code == 200
        futures[0].result(timeout=5)
    assert guard[1].execute("SELECT status FROM orders WHERE id = '1'").fetchone()[0] == "paid"
    assert guard[1].execute("SELECT COUNT(*) FROM payments WHERE transaction_id = 'fake-pn-1'").fetchone()[0] == 1


def test_proxy_hops_and_missing_header_use_trusted_side(guard):
    from starlette.requests import Request

    def request(header):
        headers = [(b"x-forwarded-for", header.encode())] if header else []
        return Request({"type": "http", "headers": headers, "client": ("203.0.113.9", 100)})

    assert push_guard.client_ip(request("fake, 203.0.113.2, 10.0.0.2, 10.0.0.1"), 2) == "203.0.113.2"
    assert push_guard.client_ip(request(""), 1) == "203.0.113.9"
    assert push_guard.client_ip(request("forged"), 1) == "203.0.113.9"
    assert push_guard.client_ip(request("forged, 10.0.0.1"), 1) == "203.0.113.9"


def test_delayed_provider_keeps_push_live_for_full_expiration(guard):
    add_order(guard, seconds=None)

    class SlowPey(FakePeyClient):
        def create_push(self, *args, **kwargs):
            guard[4][0] += timedelta(seconds=30)
            return super().create_push(*args, **kwargs)

    fake = SlowPey()
    guard[0].app.dependency_overrides[get_pey_client] = lambda: fake
    assert send(guard).status_code == 200
    guard[4][0] += timedelta(seconds=330)
    response = send(guard)
    assert response.json() == {"already_sent": True, "seconds_left": 30}
    assert len(fake.pushes) == 1 and count(guard) == 1


@pytest.mark.parametrize("change", ["paid", "split", "expires"])
def test_order_revalidated_after_reservation_before_provider(guard, monkeypatch, change):
    add_order(guard)
    real_reserve = push_guard.reserve

    def reserve_then_change(conn, *args):
        result = real_reserve(conn, *args)
        if change == "paid":
            conn.execute("UPDATE orders SET status = 'paid' WHERE id = '1'")
        elif change == "expires":
            guard[4][0] += timedelta(seconds=241)
        else:
            splits.ensure_tables(conn)
            conn.execute("INSERT INTO order_splits (id,order_id,idx,amount_cents,num_ref,codi_qr_id) VALUES ('part','1',1,1000,'part','part')")
        conn.commit()
        return result

    monkeypatch.setattr(push_guard, "reserve", reserve_then_change)
    assert send(guard).status_code == 409
    assert guard[2].pushes == [] and count(guard) == 0
