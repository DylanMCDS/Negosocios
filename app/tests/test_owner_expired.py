"""Owner view reports a stale pending order as expired, without writing."""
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
    settings = Settings(database_path=str(tmp_path / "owner_expired.db"))
    app = create_app(web_dist=None)
    app.dependency_overrides[get_settings] = lambda: settings
    app.dependency_overrides[get_pey_client] = lambda: FakePeyClient()
    clock = {"now": EXPIRY}
    app.dependency_overrides[get_now] = lambda: clock["now"]
    with TestClient(app) as client:
        business = client.post("/api/businesses", json={"name": "Tacos", "category": "Comida", "zone": "Centro"}).json()
        order = client.post("/api/orders", json={"business_id": business["id"], "amount_cents": 100, "concept": "Taco"},
                            headers={"Idempotency-Key": "k"}).json()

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

        yield client, order, setup, stored


def test_owner_sees_expired_after_expires_at(api):
    client, order, setup, stored = api
    setup("2026-01-01T11:59:00+00:00")
    for key in (order["public_ref"], order["id"]):
        body = client.get(f"/api/orders/{key}").json()["order"]
        assert body["status"] == "expired"
        assert body["id"] == order["id"]
    setup("2026-01-01 11:59:00")  # naive date = UTC
    assert client.get(f"/api/orders/{order['id']}").json()["order"]["status"] == "expired"
    assert stored()["status"] == "pending"


def test_owner_sees_pending_before_expires_at(api):
    client, order, setup, _ = api
    setup("2026-01-01T12:01:00+00:00")
    assert client.get(f"/api/orders/{order['public_ref']}").json()["order"]["status"] == "pending"


@pytest.mark.parametrize("status", ["paid", "failed"])
def test_owner_paid_order_not_marked_expired(api, status):
    client, order, setup, _ = api
    setup("2026-01-01T11:59:00+00:00", status=status)
    assert client.get(f"/api/orders/{order['public_ref']}").json()["order"]["status"] == status
