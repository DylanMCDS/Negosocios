import hashlib

import pytest
from fastapi.testclient import TestClient

from app.config import Settings, get_settings
from app.db import connect, init_db
from app.main import create_app
from app.routers.orders import get_pey_client
from app.services.pey import FakePeyClient

BODY = {"name": "Tacos de Rosa", "category": "Tacos", "zone": "Tianguis"}
T401 = ("Solo el dueño del puesto puede hacer esto, desde el celular donde lo creó. "
        "Si cambiaste de celular, toca «Crear mi negocio» y arma tu puesto otra vez.")
T403 = "Este puesto es de otra persona. Abre el tuyo desde el celular donde lo creaste."
T403_ROSA = "Este es el puesto de ejemplo. Aquí no se puede cambiar eso. Crea el tuyo."
T409 = "Este puesto ya está protegido. Si es tuyo, ábrelo desde el celular donde lo protegiste."
T429 = "Ya se crearon varios puestos desde aquí. Espera una hora y vuelve a intentar."


def build(tmp_path, **overrides):
    settings = Settings(database_path=str(tmp_path / "owner.db"), **{"cookie_secure": False, **overrides})
    application = create_app(web_dist=None)
    application.dependency_overrides[get_settings] = lambda: settings
    fake = FakePeyClient()
    application.dependency_overrides[get_pey_client] = lambda: fake
    return application, settings


@pytest.fixture
def api(tmp_path):
    application, settings = build(tmp_path)
    with TestClient(application) as client:
        conn = connect(settings.database_path)
        init_db(conn)
        conn.execute("INSERT OR IGNORE INTO businesses(id,name,category,zone,demo_data) VALUES "
                     "('rosa','Tacos de Doña Rosa','Tacos','Tianguis',1)")
        conn.commit()
        conn.close()
        yield client, application, settings


def other_client(application):
    return TestClient(application)


def make(client, **extra):
    response = client.post("/api/businesses", json=BODY, headers=extra)
    assert response.status_code == 201, response.text
    return response.json()["id"]


def legacy(settings, business_id="legacy"):
    """A business created before owner auth existed: hash NULL."""
    conn = connect(settings.database_path)
    conn.execute("INSERT INTO businesses(id,name,category,zone,demo_data) VALUES (?,?,?,?,0)",
                 (business_id, "Viejo", "Tacos", "Tianguis"))
    conn.commit()
    conn.close()
    return business_id


def order(client, business_id, key="k1"):
    return client.post("/api/orders", headers={"Idempotency-Key": key},
                       json={"business_id": business_id, "amount_cents": 1234, "concept": "Tacos"})


def test_create_business_sets_owner_cookie(api):
    client, _, settings = api
    business_id = make(client)
    key = client.cookies.get(f"owner_{business_id}")
    assert key and len(key) >= 32
    conn = connect(settings.database_path)
    stored = conn.execute("SELECT owner_key_hash FROM businesses WHERE id=?", (business_id,)).fetchone()[0]
    conn.close()
    assert stored == hashlib.sha256(key.encode()).hexdigest()
    assert key not in client.get(f"/api/businesses/{business_id}").text


def test_owner_cookie_flags(tmp_path):
    application, _ = build(tmp_path, cookie_secure=True)
    with TestClient(application, base_url="https://testserver") as client:
        response = client.post("/api/businesses", json=BODY)
    header = response.headers["set-cookie"].lower()
    business_id = response.json()["id"]
    assert header.startswith(f"owner_{business_id}=")
    for flag in ("httponly", "samesite=lax", "secure", "path=/", "max-age=31536000"):
        assert flag in header


def test_claim_once_only(api):
    client, application, settings = api
    business_id = legacy(settings)
    status = client.get(f"/api/businesses/{business_id}/owner-status")
    assert status.json() == {"protected": False, "is_owner": False}
    first = client.post(f"/api/businesses/{business_id}/claim")
    assert first.status_code == 200, first.text
    assert client.cookies.get(f"owner_{business_id}")
    second = other_client(application).post(f"/api/businesses/{business_id}/claim")
    assert second.status_code == 409 and second.json()["detail"] == T409
    assert client.post(f"/api/businesses/{business_id}/claim").status_code == 409


def test_claim_rosa_forbidden(api):
    client, _, _ = api
    response = client.post("/api/businesses/rosa/claim")
    assert response.status_code == 403 and response.json()["detail"] == T403_ROSA


def test_owner_status(api):
    client, application, settings = api
    mine = make(client)
    assert client.get(f"/api/businesses/{mine}/owner-status").json() == {"protected": True, "is_owner": True}
    stranger = other_client(application)
    assert stranger.get(f"/api/businesses/{mine}/owner-status").json() == {"protected": True, "is_owner": False}
    open_one = legacy(settings)
    assert stranger.get(f"/api/businesses/{open_one}/owner-status").json() == {"protected": False, "is_owner": False}
    assert stranger.get("/api/businesses/nope/owner-status").status_code == 404


def test_points_open_when_hash_null(api):
    client, _, settings = api
    business_id = legacy(settings)
    created = client.post("/api/points", json={"business_id": business_id, "kind": "cashier", "label": "Caja"})
    assert created.status_code == 201
    assert client.delete(f"/api/points/{created.json()['id']}").status_code == 200
    assert order(client, business_id).status_code == 201


def test_points_require_owner_when_hash_set(api):
    client, application, _ = api
    business_id = make(client)
    point = {"business_id": business_id, "kind": "cashier", "label": "Caja"}
    stranger = other_client(application)
    denied = stranger.post("/api/points", json=point)
    assert denied.status_code == 401 and denied.json()["detail"] == T401
    created = client.post("/api/points", json=point)
    assert created.status_code == 201
    point_id = created.json()["id"]
    assert stranger.delete(f"/api/points/{point_id}").status_code == 401
    assert client.delete(f"/api/points/{point_id}").status_code == 200


def test_other_business_key_is_403(api):
    client, application, _ = api
    mine = make(client)
    theirs_client = other_client(application)
    theirs = make(theirs_client)
    point = {"business_id": theirs, "kind": "cashier", "label": "Caja"}
    denied = client.post("/api/points", json=point)
    assert denied.status_code == 403 and denied.json()["detail"] == T403
    assert order(client, theirs).status_code == 403
    assert order(client, mine).status_code == 201
    client.cookies.set(f"owner_{theirs}", "clave-equivocada")
    assert client.post("/api/points", json=point).status_code == 403


def test_create_order_requires_owner_when_hash_set(api):
    client, application, _ = api
    business_id = make(client)
    denied = order(other_client(application), business_id)
    assert denied.status_code == 401 and denied.json()["detail"] == T401
    assert order(client, business_id).status_code == 201


def test_rosa_allows_order_and_attach_but_not_point_changes(api):
    client, _, settings = api
    assert order(client, "rosa").status_code == 201
    point = client.post("/api/points", json={"business_id": "rosa", "kind": "cashier", "label": "Caja"})
    assert point.status_code == 403 and point.json()["detail"] == T403_ROSA
    conn = connect(settings.database_path)
    conn.execute("CREATE TABLE IF NOT EXISTS points (id TEXT PRIMARY KEY, business_id TEXT NOT NULL, "
                 "kind TEXT NOT NULL, label TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1, "
                 "icon TEXT NOT NULL DEFAULT 'pin', target TEXT)")
    conn.execute("INSERT INTO points(id,business_id,kind,label,target) VALUES ('rp','rosa','cashier','Caja','assigned')")
    conn.commit()
    conn.close()
    order_id = order(client, "rosa", "k2").json()["public_ref"]
    attach = client.post("/api/points/rp/orders", json={"order_id": order_id})
    assert attach.status_code == 200, attach.text
    revoke = client.delete("/api/points/rp")
    assert revoke.status_code == 403 and revoke.json()["detail"] == T403_ROSA


def test_business_creation_cap_5_per_hour_429(tmp_path):
    application, _ = build(tmp_path)
    with TestClient(application) as client:
        for _ in range(5):
            make(client)
        sixth = client.post("/api/businesses", json=BODY)
        assert sixth.status_code == 429 and sixth.json()["detail"] == T429
        assert "set-cookie" not in sixth.headers
