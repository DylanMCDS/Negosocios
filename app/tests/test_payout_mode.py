import pytest
from fastapi.testclient import TestClient

from app.config import Settings, get_settings
from app.main import create_app
from app.routers.orders import get_pey_client
from app.services.pey import QrResult

BBVA = "012180015678901230"  # valid CLABE


class CapablePey:
    """Fake pey client that DOES support bankAccountId: the flag, not the client, must gate mode=pey."""

    def create_qr(self, amount_mxn, concept, num_ref, expiration_s, bank_account_id=None):
        return QrResult("qr-1", "demo_data:true:qr-1")


@pytest.fixture
def api(tmp_path, monkeypatch):
    monkeypatch.delenv("PEY_DIRECT_PAYOUT_ENABLED", raising=False)  # before Settings() reads the env
    settings = Settings(database_path=str(tmp_path / "mode.db"))
    application = create_app(web_dist=None)
    application.dependency_overrides[get_settings] = lambda: settings
    application.dependency_overrides[get_pey_client] = lambda: CapablePey()
    with TestClient(application) as client:
        biz = client.post("/api/businesses", json={"name": "Tacos de Rosa", "category": "Tacos", "zone": "Tianguis"})
        assert biz.status_code == 201
        yield client, biz.json()["id"]


def put(client, bid, **body):
    return client.put(f"/api/businesses/{bid}/payout-account", json=body)


def test_mode_pey_rejected_by_default(api, monkeypatch):
    monkeypatch.delenv("PEY_DIRECT_PAYOUT_ENABLED", raising=False)
    client, bid = api
    r = put(client, bid, clabe=BBVA, mode="pey", pey_bank_account_id="ba-1")
    assert r.status_code == 422
    assert client.get(f"/api/businesses/{bid}/payout-account").status_code == 404  # nothing saved


def test_mode_simulated_still_works(api, monkeypatch):
    monkeypatch.delenv("PEY_DIRECT_PAYOUT_ENABLED", raising=False)
    client, bid = api
    r = put(client, bid, clabe=BBVA, mode="simulated")
    assert r.status_code == 200
    assert r.json()["mode"] == "simulated"
