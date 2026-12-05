"""Proxy IP admission regressions using real requests, SQLite and the offline Fake."""
import pytest
from fastapi.testclient import TestClient
from starlette.requests import Request

from app.config import Settings, get_settings
from app.db import connect, init_db
from app.main import create_app
from app.routers.orders import get_pey_client
from app.services import push_guard
from app.services.pey import FakePeyClient

BODY = {"name": "Tacos", "category": "Tacos", "zone": "Tianguis"}
T429 = "Ya se crearon varios puestos desde aquí. Espera una hora y vuelve a intentar."
CLIENT_IP = "203.0.113.20"


def request(header=None, **extra):
    headers = {"x-forwarded-for": header} if header is not None else {}
    headers.update(extra)
    return Request({"type": "http", "headers": [(k.encode(), v.encode()) for k, v in headers.items()],
                    "client": ("10.0.0.9", 1234)})


def test_client_ip_uses_rightmost_entry_with_one_hop():
    assert push_guard.client_ip(request(CLIENT_IP), 1) == CLIENT_IP
    assert push_guard.client_ip(request("2001:db8::1"), 1) == "2001:db8::1"


def test_client_ip_ignores_left_forged_entries():
    assert push_guard.client_ip(request(f"forged, 192.0.2.1, {CLIENT_IP}"), 1) == CLIENT_IP
    assert push_guard.client_ip(request(f"forged, {CLIENT_IP}, 10.0.0.1"), 2) == CLIENT_IP


@pytest.mark.parametrize("header,hops", [(None, 1), (CLIENT_IP, 2), ("", 1),
    ("192.0.2.1, invalid", 1), ("invalid, 10.0.0.1", 2), (CLIENT_IP, 0), (CLIENT_IP, -1)])
def test_client_ip_falls_back_to_peer_without_header(header, hops):
    assert push_guard.client_ip(request(header, **{"cf-connecting-ip": CLIENT_IP,
        "true-client-ip": CLIENT_IP, "x-real-ip": CLIENT_IP}), hops) == "10.0.0.9"


@pytest.fixture
def application(tmp_path):
    settings = Settings(database_path=str(tmp_path / "proxy.db"), push_hash_secret="offline-proxy-test",
                        cookie_secure=False, trusted_proxy_hops=1, push_enabled=True, push_per_ip_hour=1)
    app = create_app(web_dist=None)
    app.dependency_overrides[get_settings] = lambda: settings
    fake = FakePeyClient()
    app.dependency_overrides[get_pey_client] = lambda: fake
    conn = connect(settings.database_path)
    init_db(conn)
    conn.close()
    return app, settings, fake


def signup(app, index, ip=CLIENT_IP):
    with TestClient(app, client=(f"10.0.0.{index}", 1234)) as client:
        return client.post("/api/businesses", json=BODY, headers={"x-forwarded-for": ip})


def test_signup_sixth_from_same_client_behind_rotating_proxy_is_429(application):
    app, _, _ = application
    for index in range(1, 6):
        assert signup(app, index).status_code == 201
    sixth = signup(app, 6)
    assert sixth.status_code == 429
    assert sixth.json()["detail"] == T429


def test_signup_other_client_still_allowed(application):
    app, _, _ = application
    for index in range(1, 6):
        assert signup(app, index).status_code == 201
    assert signup(app, 1, "203.0.113.21").status_code == 201


def test_push_ip_limit_uses_forwarded_client(application):
    app, settings, fake = application
    with TestClient(app, client=("10.0.0.1", 1234)) as client:
        business = client.post("/api/businesses", json=BODY).json()["id"]
        order = client.post("/api/orders", headers={"idempotency-key": "proxy-order"},
            json={"business_id": business, "amount_cents": 10, "concept": "Tacos"})
        assert order.status_code == 201
        ref = order.json()["public_ref"]
        first = client.post(f"/api/orders/{ref}/push", json={"phone": "5512345678"},
                            headers={"x-forwarded-for": CLIENT_IP})
        assert first.status_code == 200
    with TestClient(app, client=("10.0.0.2", 1234)) as client:
        limited = client.post(f"/api/orders/{ref}/push", json={"phone": "5512345678"},
                              headers={"x-forwarded-for": CLIENT_IP})
        assert limited.status_code == 429
        assert limited.json()["detail"] == push_guard.LIMIT
    conn = connect(settings.database_path)
    row = conn.execute("SELECT ip_hash FROM push_reservations").fetchone()
    conn.close()
    assert row["ip_hash"] == push_guard.phone_hash("ip:" + CLIENT_IP, settings.push_hash_secret)
    assert len(fake.pushes) == 1
