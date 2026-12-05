import base64
import hashlib
import hmac
import json
import logging
from datetime import UTC, datetime

import pytest
from fastapi.testclient import TestClient

from app.config import get_settings
from app.main import create_app
from app.services.pey_webhook import verify_webhook
from app.tests.test_webhooks import SECRET, count, order, post
from app.tests.test_webhooks import api as api_fixture


@pytest.fixture(name="api")
def webhook_api(tmp_path, monkeypatch):
    monkeypatch.setenv("DATABASE_PATH", str(tmp_path / "startup.db"))
    yield from api_fixture.__wrapped__(tmp_path)


def post_empty_key_signature(client):
    body = json.dumps({"type": "codi.qr.payment_received", "amount": 10.5,
                       "codiQrId": "qr-1", "numRef": "1234", "transactionId": "forged"})
    timestamp = str(int(datetime.now(UTC).timestamp()))
    signature = base64.b64encode(hmac.new(
        b"", f"forged.{timestamp}.{body}".encode(), hashlib.sha256).digest()).decode()
    return client.post("/api/webhooks/pey", content=body, headers={
        "webhook-id": "forged", "webhook-timestamp": timestamp,
        "webhook-signature": f"v1,{signature}", "content-type": "application/json",
    })


@pytest.mark.parametrize("secret", ["", "whsec_", " ", "whsec_!!"])
def test_degenerate_secret_rejects_forged_signature_401(api, secret):
    client, conn = api
    client.app.dependency_overrides[get_settings]().pey_webhook_secret = secret
    response = post_empty_key_signature(client)
    assert response.status_code == 401
    assert order(conn)["status"] == "pending"
    assert (count(conn, "payments"), count(conn, "webhook_events")) == (0, 0)


def test_empty_secret_never_marks_order_paid(api):
    client, conn = api
    client.app.dependency_overrides[get_settings]().pey_webhook_secret = ""
    response = post_empty_key_signature(client)
    assert response.status_code == 401
    assert order(conn)["status"] == "pending"
    assert order(conn)["paid_at"] is None
    assert (count(conn, "payments"), count(conn, "webhook_events")) == (0, 0)


def test_valid_secret_still_accepted(api):
    client, conn = api
    assert post(client).status_code == 200
    assert order(conn)["status"] == "paid"
    assert (count(conn, "payments"), count(conn, "webhook_events")) == (1, 1)


def test_short_signing_key_cannot_mark_order_paid(api):
    client, conn = api
    secret = "whsec_" + base64.b64encode(b"a" * 15).decode()
    client.app.dependency_overrides[get_settings]().pey_webhook_secret = secret
    assert post(client, secret=secret).status_code == 401
    assert order(conn)["status"] == "pending"
    assert (count(conn, "payments"), count(conn, "webhook_events")) == (0, 0)


@pytest.mark.parametrize("secret", [
    "", "whsec_", " ", "whsec_!!", "whsec_" + base64.b64encode(b"a" * 15).decode(),
    "whsec_" + base64.b64encode(b"a" * 16).decode() + "\n",
])
def test_invalid_secret_rejected_before_constructing_webhook(secret):
    with pytest.raises(ValueError, match="invalid webhook secret"):
        verify_webhook(b"{}", {}, secret)


@pytest.mark.parametrize("prefix", ["", "whsec_"])
def test_minimum_valid_secret_accepted(api, prefix):
    client, conn = api
    secret = prefix + base64.b64encode(b"a" * 16).decode()
    client.app.dependency_overrides[get_settings]().pey_webhook_secret = secret
    assert post(client, secret=secret).status_code == 200
    assert order(conn)["status"] == "paid"


@pytest.mark.parametrize("secret", ["whsec_!!", SECRET])
def test_startup_checks_secret_without_logging_value(monkeypatch, caplog, secret, tmp_path):
    monkeypatch.setenv("PEY_WEBHOOK_SECRET", secret)
    monkeypatch.setenv("DATABASE_PATH", str(tmp_path / "startup.db"))
    with caplog.at_level(logging.WARNING), TestClient(create_app(web_dist=None)):
        pass
    records = [record for record in caplog.records if record.name == "app.routers.webhooks"]
    assert len(records) == (0 if secret == SECRET else 1)
    assert secret not in caplog.text
