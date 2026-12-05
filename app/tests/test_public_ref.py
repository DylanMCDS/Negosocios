"""Public payment references are capabilities, never sequential identifiers."""
import re
import sqlite3

import pytest
from fastapi.testclient import TestClient

from app.config import Settings, get_settings
from app.db import connect, init_db
from app.main import create_app
from app.routers.orders import get_pey_client
from app.services import orders, points
from app.services.pey import FakePeyClient


@pytest.fixture
def api(tmp_path):
    settings = Settings(database_path=str(tmp_path / "refs.db"))
    app = create_app(web_dist=None)
    app.dependency_overrides[get_settings] = lambda: settings
    fake = FakePeyClient()
    app.dependency_overrides[get_pey_client] = lambda: fake
    with TestClient(app) as client:
        business = client.post("/api/businesses", json={"name": "Tacos", "category": "Comida", "zone": "Centro"}).json()
        def create(key="first"):
            response = client.post("/api/orders", json={"business_id": business["id"], "amount_cents": 100, "concept": "Taco"}, headers={"Idempotency-Key": key})
            assert response.status_code == 201
            return response.json()
        yield client, settings, fake, business, create


def test_numeric_id_without_owner_is_404(api):
    client, _, _, _, create = api
    order = create()
    assert client.get(f"/api/orders/{order['id']}").status_code == 200
    client.cookies.clear()
    for identifier in (order["id"], "9999999"):
        response = client.get(f"/api/orders/{identifier}")
        assert response.status_code == 404
        assert response.json() == {"detail": "Orden no encontrada"}


def test_order_has_unique_random_public_ref(api):
    client, settings, _, _, create = api
    first, second = create(), create("second")
    assert re.fullmatch(r"[A-Za-z0-9_-]{22}", first["public_ref"])
    assert first["public_ref"] != second["public_ref"]
    conn = connect(settings.database_path)
    with pytest.raises(sqlite3.IntegrityError):
        conn.execute("UPDATE orders SET public_ref=? WHERE id=?", (first["public_ref"], second["id"]))
    conn.close()
    client.cookies.clear()
    response = client.get(f"/api/orders/{first['public_ref']}")
    assert response.status_code == 200
    public = response.json()["order"]
    assert public["id"] == public["public_ref"] == first["public_ref"]
    assert public["amount_cents"] == 100
    assert not {"idempotency_key", "codi_qr_id", "reconciliation_reason"} & public.keys()


def test_all_order_id_routes_reject_numeric_without_owner(api):
    client, _, fake, _, create = api
    order = create()
    client.cookies.clear()
    for method, suffix, body in (("GET", "", None), ("GET", "/split", None),
                                 ("POST", "/split", {"parts": 2}), ("GET", "/settlement", None),
                                 ("POST", "/push", {"phone": "5512345678"})):
        responses = [client.request(method, f"/api/orders/{identifier}{suffix}", json=body)
                     for identifier in (order["id"], "9999999")]
        assert [response.status_code for response in responses] == [404, 404], (method, suffix)
        assert responses[0].json() == responses[1].json(), (method, suffix)
    assert fake.pushes == []


def test_push_by_ref_only(api):
    client, _, fake, _, create = api
    order = create()
    assert client.post(f"/api/orders/{order['id']}/push", json={"phone": "5512345678"}).status_code == 404
    client.cookies.clear()
    assert client.post(f"/api/orders/{order['public_ref']}/push", json={"phone": "5512345678"}).status_code == 200
    assert fake.pushes[0]["numRef"] == order["id"]


def test_old_pagar_numeric_url_not_served(api):
    client, _, _, _, create = api
    assert client.get(f"/pagar/{create()['id']}").status_code == 404


def test_migration_backfills_refs(tmp_path):
    conn = connect(tmp_path / "old.db")
    init_db(conn)
    conn.execute("DROP INDEX IF EXISTS orders_public_ref")
    if "public_ref" in {row[1] for row in conn.execute("PRAGMA table_info(orders)")}:
        conn.execute("ALTER TABLE orders DROP COLUMN public_ref")
    conn.execute("INSERT INTO businesses(id,name,category,zone) VALUES ('old','Old','C','Z')")
    conn.execute("INSERT INTO orders(id,business_id,amount_cents,concept,idempotency_key,created_at) VALUES ('1','old',100,'Taco','old','2026-12-01')")
    conn.commit()
    orders.migrate_public_refs(conn)
    ref = conn.execute("SELECT public_ref FROM orders").fetchone()[0]
    assert re.fullmatch(r"[A-Za-z0-9_-]{22}", ref)
    orders.migrate_public_refs(conn)
    assert conn.execute("SELECT public_ref FROM orders").fetchone()[0] == ref
    conn.close()


def test_resolve_and_pending_orders_expose_no_numeric_id(api):
    client, _, _, business, create = api
    order = create()
    point = client.post("/api/points", json={"business_id": business["id"], "kind": "cashier", "label": "Caja"}).json()
    assert client.post(f"/api/points/{point['id']}/orders", json={"order_id": order["id"]}).status_code == 200
    pending = client.get(f"/api/points/pending-orders?business_id={business['id']}").json()
    resolved = client.get(f"/api/points/{point['id']}/resolve").json()["orders"]
    for brief in (pending[0], resolved[0]):
        assert brief["id"] == order["public_ref"]
        assert brief["url"] == f"/pagar/{order['public_ref']}"
    # A reference returned by pending-orders can be assigned again.
    assert client.post(f"/api/points/{point['id']}/orders", json={"order_id": pending[0]["id"]}).status_code == 200


def test_reviews_probe_gives_uniform_404(api):
    client, settings, _, _, create = api
    order = create()
    for identifier in (order["id"], "9999999", "unknown-reference"):
        response = client.post("/api/reviews", json={"order_id": identifier, "stars": 5})
        assert response.status_code == 404
        assert response.json() == {"detail": "Orden no encontrada"}
    conn = connect(settings.database_path)
    conn.execute("UPDATE orders SET status='paid' WHERE id=?", (order["id"],))
    conn.commit()
    conn.close()
    response = client.post("/api/reviews", json={"order_id": order["public_ref"], "stars": 5})
    assert response.status_code == 201
    assert response.json()["order_id"] == order["public_ref"]


def test_null_public_ref_row_is_served_by_id(api):
    client, settings, _, _, create = api
    order = create()
    conn = connect(settings.database_path)
    conn.execute("UPDATE orders SET public_ref=NULL WHERE id=?", (order["id"],))
    conn.commit()
    conn.close()
    client.cookies.clear()
    assert client.get(f"/api/orders/{order['id']}").status_code == 200


def test_brief_falls_back_to_id(api):
    _, settings, _, _, create = api
    order = create()
    conn = connect(settings.database_path)
    conn.execute("UPDATE orders SET public_ref=NULL WHERE id=?", (order["id"],))
    row = conn.execute("SELECT * FROM orders WHERE id=?", (order["id"],)).fetchone()
    brief = points._brief(row)
    assert brief["id"] == order["id"]
    assert brief["url"] == f"/pagar/{order['id']}"
    conn.close()


def test_push_ip_admission_precedes_reference_probe(api):
    client, settings, fake, _, create = api
    settings.push_per_ip_hour = 1
    order = create()
    assert client.post(f"/api/orders/{order['public_ref']}/push", json={"phone": "5512345678"}).status_code == 200
    for identifier in (order["id"], order["public_ref"], "unknown"):
        assert client.post(f"/api/orders/{identifier}/push", json={"phone": "5512345678"}).status_code == 429
    assert len(fake.pushes) == 1
