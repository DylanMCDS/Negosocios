"""HACK-080: payout-account, profile and network PUT routes require the business owner (rule of HACK-079)."""
import pytest
from fastapi.testclient import TestClient

from app.db import connect, init_db
from app.tests.test_owner_auth import BODY, api, make, other_client  # noqa: F401  (api is a fixture)

CLABE = "002010077777777771"
PAYOUT = {"clabe": CLABE}
PROFILE = {"description": "Mío", "cover": "cafe", "menu": [], "whatsapp": None, "schedule": {}}
NETWORK = {"lat": 19.4, "lng": -99.13}


def statuses(call):
    return call.status_code


def test_payout_put_get_require_owner(api):
    client, application, _ = api
    business_id = make(client)
    url = f"/api/businesses/{business_id}/payout-account"
    stranger = other_client(application)
    assert stranger.put(url, json=PAYOUT).status_code == 401
    assert client.put(url, json=PAYOUT).status_code == 200
    assert stranger.get(url).status_code == 401
    assert "last4" in client.get(url).json()
    rival = other_client(application)
    make(rival)
    assert rival.put(url, json=PAYOUT).status_code == 403
    assert rival.get(url).status_code == 403


def test_profile_put_requires_owner(api):
    client, application, _ = api
    business_id = make(client)
    stranger = other_client(application)
    assert stranger.put(f"/api/profile/{business_id}", json=PROFILE).status_code == 401
    assert client.put(f"/api/profile/{business_id}", json=PROFILE).status_code == 200
    assert stranger.get(f"/api/profile/{business_id}").status_code == 200


def test_network_put_requires_owner(api):
    client, application, _ = api
    business_id = make(client)
    stranger = other_client(application)
    assert stranger.put(f"/api/network/{business_id}", json=NETWORK).status_code == 401
    assert client.put(f"/api/network/{business_id}", json=NETWORK).status_code == 200
    assert stranger.get(f"/api/network/{business_id}").status_code == 200


def test_rosa_payout_readonly_profile_forbidden(api):
    client, _, _ = api
    assert client.put("/api/businesses/rosa/payout-account", json=PAYOUT).status_code == 403
    assert client.get("/api/businesses/rosa/payout-account").status_code == 404  # read stays open, no account


def test_radius_above_max_is_422(api):
    client, _, _ = api
    params = {"lat": 19.4, "lng": -99.13}
    assert client.get("/api/network", params={**params, "radius_km": 51}).status_code == 422
    assert client.get("/api/network", params={**params, "radius_km": 50}).status_code == 200
