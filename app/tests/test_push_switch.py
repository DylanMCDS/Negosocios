import pytest
from fastapi.testclient import TestClient

from app.config import Settings, get_settings
from app.db import connect, init_db
from app.main import create_app
from app.routers.orders import get_pey_client
from app.services.pey import FakePeyClient

MSG = "Por ahora no se puede pedir el pago al celular. Paga con el QR desde otro celular o con tu app del banco."


@pytest.fixture
def make(tmp_path, monkeypatch):
    path = str(tmp_path / "switch.db")
    conn = connect(path)
    init_db(conn)
    conn.execute("INSERT INTO businesses (id, name, category, zone) VALUES ('b1', 'N', 'C', 'Z')")
    conn.execute(
        "INSERT INTO orders (id, business_id, amount_cents, concept, status, idempotency_key, codi_qr_id, created_at)"
        " VALUES ('1234', 'b1', 1050, 'Tacos', 'pending', 'k1', 'qr-1', '2026-11-26T10:00:00-06:00')")
    conn.commit()
    fake = FakePeyClient()
    clients = []

    def build(enabled_env):
        if enabled_env is None:
            monkeypatch.delenv("PUSH_ENABLED", raising=False)
        else:
            monkeypatch.setenv("PUSH_ENABLED", enabled_env)
        settings = Settings(database_path=path)
        app = create_app(web_dist=None)
        app.dependency_overrides[get_settings] = lambda: settings
        app.dependency_overrides[get_pey_client] = lambda: fake
        client = TestClient(app)
        clients.append(client)
        return client, fake, settings

    yield build
    conn.close()


def test_push_disabled_by_default_returns_503(make):
    client, _, settings = make(None)
    assert settings.push_enabled is False
    r = client.post("/api/orders/1234/push", json={"phone": "5512345678"})
    assert r.status_code == 503
    assert r.json()["detail"] == MSG


def test_push_disabled_never_calls_pey(make):
    client, fake, _ = make("false")
    # invalid order id: must answer 503 before reading the database or calling pey
    r = client.post("/api/orders/nope/push", json={"phone": "5512345678"})
    assert r.status_code == 503
    assert fake.pushes == []


def test_push_enabled_flag_restores_current_behavior(make):
    client, _, settings = make("true")
    assert settings.push_enabled is True
    r = client.post("/api/orders/1234/push", json={"phone": "5512345678"})
    assert r.status_code == 200
    assert r.json()["sent"] is True


def test_app_boots_without_push_hash_secret(monkeypatch):
    monkeypatch.delenv("PUSH_HASH_SECRET", raising=False)
    assert get_settings().push_hash_secret == ""
    with pytest.raises(RuntimeError):
        get_settings().require_push_secret()
    with TestClient(create_app(web_dist=None)) as client:
        assert client.get("/api/health").status_code == 200


def test_push_disabled_answers_503_even_if_pey_is_not_configured(monkeypatch, tmp_path):
    monkeypatch.delenv("PUSH_ENABLED", raising=False)
    monkeypatch.delenv("PEY_API_KEY", raising=False)
    monkeypatch.setenv("DATABASE_PATH", str(tmp_path / "x.db"))
    with TestClient(create_app(web_dist=None)) as client:
        r = client.post("/api/orders/1234/push", json={"phone": "5512345678"})
    assert r.status_code == 503


def test_push_enabled_without_hash_secret_fails_closed(make, monkeypatch):
    client, fake, _ = make("true")
    monkeypatch.delenv("PUSH_HASH_SECRET", raising=False)
    client.app.dependency_overrides[get_settings] = get_settings  # re-read env: secret now missing
    r = client.post("/api/orders/1234/push", json={"phone": "5512345678"})
    assert r.status_code == 503
    assert fake.pushes == []
