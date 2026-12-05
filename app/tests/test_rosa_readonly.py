"""HACK-100: `rosa` (demo) is read-only for profile/schedule, and its order ids leak nothing."""
from app.tests.test_owner_auth import T403_ROSA, api, order  # noqa: F401  (api is a fixture)

T404_ORDER = "No encontramos ese cobro. Puede que no sea de tu puesto."
PROFILE = {"description": "Mío", "cover": "cafe", "menu": [], "whatsapp": None, "schedule": {}}
NETWORK = {"lat": 19.4, "lng": -99.13, "schedule": {}}


def test_rosa_profile_put_forbidden(api):
    client, _, _ = api
    before = client.get("/api/profile/rosa").json()
    response = client.put("/api/profile/rosa", json=PROFILE)
    assert response.status_code == 403 and response.json()["detail"] == T403_ROSA
    assert client.get("/api/profile/rosa").json() == before


def test_rosa_network_put_forbidden(api):
    client, _, _ = api
    before = client.get("/api/network/rosa").json()
    response = client.put("/api/network/rosa", json=NETWORK)
    assert response.status_code == 403 and response.json()["detail"] == T403_ROSA
    assert client.get("/api/network/rosa").json() == before


def test_rosa_public_profile_still_readable(api):
    client, _, _ = api
    assert client.get("/api/profile/rosa").status_code == 200
    assert client.get("/api/network/rosa").status_code not in (401, 403)  # 404: this fixture does not seed it
    assert client.get("/api/network", params={"lat": 19.4, "lng": -99.13}).status_code == 200


def test_rosa_settlement_404_same_as_missing(api):
    client, _, _ = api
    created = order(client, "rosa").json()
    real = client.get(f"/api/orders/{created['id']}/settlement")
    missing = client.get("/api/orders/999999/settlement")
    assert real.status_code == missing.status_code == 404
    assert real.json() == missing.json() == {"detail": T404_ORDER}


def test_rosa_split_404_same_as_missing(api):
    client, _, _ = api
    created = order(client, "rosa").json()
    real = client.get(f"/api/orders/{created['id']}/split")
    missing = client.get("/api/orders/999999/split")
    assert real.status_code == missing.status_code == 404
    assert real.json() == missing.json() == {"detail": T404_ORDER}


def test_rosa_order_create_and_public_read_still_work(api):
    client, _, _ = api
    created = order(client, "rosa")
    assert created.status_code == 201
    ref = created.json().get("public_ref")
    assert ref and client.get(f"/api/orders/{ref}").status_code == 200
