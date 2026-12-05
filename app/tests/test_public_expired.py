"""Public order view reports a stale pending order as expired, without writing."""
from datetime import UTC, datetime

import pytest
from fastapi.testclient import TestClient

from app.config import Settings, get_settings
from app.db import connect
from app.main import create_app
from app.routers.orders import get_now, get_pey_client
from app.services.pey import FakePeyClient

EXPIRY = datetime(2026, 1, 1, 12, 0, 0, tzinfo=UTC)


@pytest.fixture
def api(tmp_path):
    settings = Settings(database_path=str(tmp_path / "expired.db"))
    app = create_app(web_dist=None)
    app.dependency_overrides[get_settings] = lambda: settings
    app.dependency_overrides[get_pey_client] = lambda: FakePeyClient()
    clock = {"now": EXPIRY}
    app.dependency_overrides[get_now] = lambda: clock["now"]
    with TestClient(app) as client:
        business = client.post("/api/businesses", json={"name": "Tacos", "category": "Comida", "zone": "Centro"}).json()
        response = client.post("/api/orders", json={"business_id": business["id"], "amount_cents": 100, "concept": "Taco"},
                               headers={"Idempotency-Key": "k"})
        order = response.json()

        def setup(expires_at, status="pending", now=EXPIRY):
            conn = connect(settings.database_path)
            conn.execute("UPDATE orders SET expires_at=?, status=? WHERE id=?", (expires_at, status, order["id"]))
            conn.commit()
            conn.close()
            clock["now"] = now

        def stored():
            conn = connect(settings.database_path)
            row = conn.execute("SELECT status, expires_at FROM orders WHERE id=?", (order["id"],)).fetchone()
            conn.close()
            return dict(row)

        def public():
            owner_cookies = dict(client.cookies)
            client.cookies.clear()
            response = client.get(f"/api/orders/{order['public_ref']}")
            client.cookies.update(owner_cookies)
            return response.json()["order"]

        yield client, order, setup, public, stored


def test_public_order_pending_past_expiry_reports_expired(api):
    _, order, setup, public, stored = api
    before = stored()
    setup("2026-01-01T11:59:00+00:00")
    assert public()["status"] == "expired"
    assert stored() == {"status": "pending", "expires_at": "2026-01-01T11:59:00+00:00"} and before["status"] == "pending"


def test_public_order_pending_at_exact_expiry_reports_expired(api):
    _, _, setup, public, _ = api
    setup("2026-01-01T12:00:00")  # naive = UTC
    assert public()["status"] == "expired"


def test_public_order_pending_before_expiry_stays_pending(api):
    _, _, setup, public, _ = api
    setup("2026-01-01T12:00:01+00:00")
    assert public()["status"] == "pending"


def test_public_order_pending_without_expires_at_stays_pending(api):
    _, _, setup, public, _ = api
    setup(None)
    assert public()["status"] == "pending"


def test_public_order_paid_after_expiry_stays_paid(api):
    _, _, setup, public, _ = api
    setup("2026-01-01T11:00:00+00:00", status="paid")
    assert public()["status"] == "paid"


def test_owner_view_of_expired_pending_order_is_expired(api):
    client, order, setup, _, _ = api
    setup("2026-01-01T11:00:00+00:00")
    assert client.get(f"/api/orders/{order['public_ref']}").json()["order"]["status"] == "expired"
