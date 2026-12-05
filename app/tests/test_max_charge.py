"""HACK-075: demo charge cap (MAX_CHARGE_CENTS) enforced at the API, the pey adapters and startup."""
import subprocess
import sys
from pathlib import Path

import httpx
import pytest
import yaml
from fastapi.testclient import TestClient
from pydantic import ValidationError

from app.config import Settings, get_settings
from app.main import create_app
from app.routers.orders import get_pey_client
from app.services.pey import FakePeyClient, HttpPeyClient, PeyError

ROOT = Path(__file__).resolve().parents[2]
CAP_TEXT = "En esta demo solo se puede cobrar hasta $0.15. Pon un monto de $0.15 o menos."


@pytest.fixture
def api(tmp_path, monkeypatch):
    monkeypatch.setenv("MAX_CHARGE_CENTS", "15")
    fake = FakePeyClient()
    settings = Settings(database_path=str(tmp_path / "cap.db"))
    application = create_app(web_dist=None)
    application.dependency_overrides[get_settings] = lambda: settings
    application.dependency_overrides[get_pey_client] = lambda: fake
    with TestClient(application) as client:
        yield client, fake


def new_business(client, name="Tacos"):
    response = client.post("/api/businesses", json={"name": name, "category": "Tacos", "zone": "Z"})
    assert response.status_code == 201
    return response.json()["id"]


def charge(client, business_id, cents, key="k1"):
    return client.post("/api/orders", headers={"Idempotency-Key": key},
                       json={"business_id": business_id, "amount_cents": cents, "concept": "Cena"})


def test_order_above_cap_returns_422(api):
    client, fake = api
    response = charge(client, new_business(client), 16)
    assert response.status_code == 422
    assert CAP_TEXT in response.text
    assert fake.requests == []


def test_order_at_cap_is_accepted(api):
    client, _ = api
    assert charge(client, new_business(client), 15).status_code == 201


def test_cap_applies_to_rosa_and_new_business(api):
    client, fake = api
    for key, biz in (("r", "rosa"), ("n", new_business(client, "Nuevo"))):
        assert charge(client, biz, 16, key).status_code == 422
    assert fake.requests == []


def _counting_client(calls):
    def respond(request):
        calls.append(request)
        return httpx.Response(201, json={"id": "qr", "qrString": "s", "transactionId": "t"})
    return httpx.Client(transport=httpx.MockTransport(respond))


def test_http_adapter_rejects_above_cap_before_network(monkeypatch):
    monkeypatch.setenv("MAX_CHARGE_CENTS", "15")
    calls = []
    with _counting_client(calls) as http:
        pey = HttpPeyClient("k", client=http)
        with pytest.raises(PeyError) as err:
            pey.create_qr(0.16, "Cena", "1", 360)
        assert err.value.error_type == "AMOUNT_ABOVE_CAP"
        assert calls == []
        assert pey.create_qr(0.15, "Cena", "1", 360).id == "qr"
        assert len(calls) == 1


def test_http_adapter_push_rejects_above_cap(monkeypatch):
    monkeypatch.setenv("MAX_CHARGE_CENTS", "15")
    calls = []
    with _counting_client(calls) as http:
        with pytest.raises(PeyError) as err:
            HttpPeyClient("k", client=http).create_push("5512345678", 0.16, "Cena", "1")
    assert err.value.error_type == "AMOUNT_ABOVE_CAP"
    assert calls == []


def test_split_cannot_exceed_cap(monkeypatch):
    monkeypatch.setenv("MAX_CHARGE_CENTS", "15")
    fake = FakePeyClient()
    with pytest.raises(PeyError) as err:
        fake.create_qr(0.16, "Parte", "1", 360)
    assert err.value.error_type == "AMOUNT_ABOVE_CAP"
    with pytest.raises(PeyError):
        fake.create_push("5512345678", 0.16, "Parte", "1")
    assert fake.requests == [] and fake.pushes == []
    assert fake.create_qr(0.15, "Parte", "1", 360).id


@pytest.mark.parametrize("bad", ["abc", "0", "-1", "100001"])
def test_invalid_env_cap_fails_closed(monkeypatch, bad):
    monkeypatch.setenv("MAX_CHARGE_CENTS", bad)
    with pytest.raises(ValidationError):
        create_app(web_dist=None)


def test_settings_defaults_with_clean_env(monkeypatch):
    for key in ("MAX_CHARGE_CENTS", "PUSH_ENABLED", "COOKIE_SECURE",
                "DEMO_ENDPOINTS_ENABLED", "PEY_DIRECT_PAYOUT_ENABLED"):
        monkeypatch.delenv(key, raising=False)
    settings = Settings()
    assert settings.max_charge_cents == 15
    assert settings.push_enabled is False
    assert settings.demo_endpoints_enabled is False
    assert settings.pey_direct_payout_enabled is False
    assert settings.cookie_secure is True


def test_health_limits_exposes_cap_and_push_flag(monkeypatch):
    monkeypatch.setenv("MAX_CHARGE_CENTS", "15")
    monkeypatch.setenv("PUSH_ENABLED", "false")
    client = TestClient(create_app(web_dist=None))
    assert client.get("/api/health/limits").json() == {"max_charge_cents": 15, "push_enabled": False}
    assert client.get("/api/health").json() == {"status": "ok"}


def test_render_pins_cap_to_15():
    spec = yaml.safe_load((ROOT / "render.yaml").read_text(encoding="utf-8"))
    env = {e["key"]: e for e in spec["services"][0]["envVars"]}
    assert env["MAX_CHARGE_CENTS"]["value"] == "15"
    assert "DEMO_ENDPOINTS_ENABLED" not in env
    assert "PEY_DIRECT_PAYOUT_ENABLED" not in env


def test_module_import_fails_with_invalid_cap(monkeypatch):
    monkeypatch.setenv("MAX_CHARGE_CENTS", "abc")
    result = subprocess.run([sys.executable, "-c", "import app.main"], cwd=ROOT,
                            capture_output=True, text=True, timeout=60)
    assert result.returncode != 0
    assert "ValidationError" in result.stderr
