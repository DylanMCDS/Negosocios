import pytest
from fastapi.testclient import TestClient

from app.db import connect, init_db
from app.main import create_app
from app.routers.orders import get_pey_client
from app.services.pey import FakePeyClient


@pytest.fixture
def db_path(tmp_path, monkeypatch):
    path = tmp_path / "fresh.db"
    monkeypatch.setenv("DATABASE_PATH", str(path))
    return path


def _client():
    application = create_app(web_dist=None)
    application.dependency_overrides[get_pey_client] = lambda: FakePeyClient()
    return TestClient(application)


def test_creating_order_for_demo_business_works_on_empty_database(db_path):
    assert not db_path.exists()
    with _client() as client:
        r = client.post(
            "/api/orders",
            headers={"Idempotency-Key": "k1"},
            json={"business_id": "rosa", "amount_cents": 10000, "concept": "Orden de tacos"},
        )
        assert r.status_code == 201, r.text
        assert r.json()["business_id"] == "rosa"
        business = client.get("/api/businesses/rosa").json()
    assert business["name"] == "Tacos de Doña Rosa"
    conn = connect(db_path)
    # Only the business is created: sales and expenses stay in POST /api/demo/seed.
    assert conn.execute("SELECT COUNT(*) FROM expenses").fetchone()[0] == 0
    assert conn.execute("SELECT COUNT(*) FROM orders").fetchone()[0] == 1  # only the one just created
    conn.close()


def test_startup_does_not_duplicate_existing_business(db_path):
    conn = connect(db_path)
    init_db(conn)
    conn.execute(
        "INSERT INTO businesses (id, name, category, zone, demo_data) VALUES ('rosa', 'Nombre editado', 'Otro', 'Z', 0)"
    )
    conn.commit()
    conn.close()
    for _ in range(2):
        with _client():
            pass
    conn = connect(db_path)
    rows = conn.execute("SELECT name, demo_data FROM businesses WHERE id = 'rosa'").fetchall()
    conn.close()
    assert [tuple(r) for r in rows] == [("Nombre editado", 0)]


SEEDED_POINTS = {
    "rosa-caja": ("Caja", "cashier", "cash", "current"),
    "rosa-mesa-1": ("Mesa 1", "table", "table", "assigned"),
    "rosa-mesa-2": ("Mesa 2", "table", "table", "assigned"),
}


def _seeded_points(client):
    response = client.get("/api/points", params={"business_id": "rosa"})
    assert response.status_code == 200, response.text
    return response.json()["points"]


def test_empty_db_boot_seeds_rosa_and_three_points(db_path):
    assert not db_path.exists()
    with _client() as client:
        business = client.get("/api/businesses/rosa")
        assert business.status_code == 200
        assert business.json()["id"] == "rosa"
        assert business.json()["demo_data"] is True
        points = _seeded_points(client)
        assert {point["id"]: (point["label"], point["kind"], point["icon"], point["target"])
                for point in points} == SEEDED_POINTS
        assert all(point["active"] and point["demo_data"] for point in points)
    with connect(db_path) as conn:
        assert conn.execute("SELECT COUNT(*) FROM orders").fetchone()[0] == 0
        assert conn.execute("SELECT COUNT(*) FROM expenses").fetchone()[0] == 0


def test_seed_is_idempotent_and_ids_fixed(db_path, tmp_path):
    from app.services.bootstrap import ensure_demo_business

    for path in (db_path, tmp_path / "redeploy.db"):
        assert ensure_demo_business(str(path)) is True
        assert ensure_demo_business(str(path)) is False
        with connect(path) as conn:
            rows = conn.execute("SELECT id,label,kind,icon,target FROM points WHERE business_id='rosa'").fetchall()
            assert {row["id"]: tuple(row)[1:] for row in rows} == SEEDED_POINTS
            conn.execute("UPDATE points SET label='Etiqueta existente' WHERE id='rosa-caja'")
        assert ensure_demo_business(str(path)) is False
        with connect(path) as conn:
            assert conn.execute("SELECT label FROM points WHERE id='rosa-caja'").fetchone()[0] == "Etiqueta existente"
            assert conn.execute("SELECT COUNT(*) FROM points").fetchone()[0] == 3


def test_rosa_points_cannot_be_revoked(db_path):
    with _client() as client:
        for identifier in SEEDED_POINTS:
            response = client.delete(f"/api/points/{identifier}")
            assert response.status_code == 403, response.text
        assert {point["id"] for point in _seeded_points(client) if point["active"]} == set(SEEDED_POINTS)


def test_p_route_resolves_seeded_points(db_path):
    with _client() as client:
        for identifier, (label, _, _, target) in SEEDED_POINTS.items():
            response = client.get(f"/api/points/{identifier}/resolve")
            assert response.status_code == 200, response.text
            resolved = response.json()
            assert resolved["business"]["id"] == "rosa"
            assert resolved["point"]["label"] == label
            assert resolved["point"]["target"] == target
            assert resolved["mode"] == "empty"
            assert resolved["orders"] == []
            opened = client.get(f"/p/{identifier}", follow_redirects=False)
            assert opened.status_code == 303
            assert opened.headers["location"] == resolved["url"] == f"/#puntos/{identifier}"
            assert opened.headers["cache-control"] == "no-store"
