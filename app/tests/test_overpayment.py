from urllib.parse import parse_qs, urlparse

import pytest

from app.db import connect
from app.services import reconciliation
from app.services import payments, expenses
from app.tests.test_owner_auth import api, legacy, make, other_client  # noqa: F401


def flagged(settings, business_id, reason="pago adicional sobre una orden ya pagada"):
    with connect(settings.database_path) as conn:
        conn.execute("INSERT INTO orders (id,business_id,amount_cents,concept,idempotency_key,status,"
                     "public_ref,reconciliation_required,reconciliation_reason,created_at,paid_at) VALUES "
                     "(?, ?, 1234, 'Tacos', ?, 'paid', ?, 1, ?, datetime('now'), datetime('now'))",
                     (f"o-{business_id}", business_id, f"k-{business_id}", f"ref-{business_id}", reason))


def test_no_default_whatsapp_number(monkeypatch):
    monkeypatch.delenv("TEAM_WHATSAPP", raising=False)
    assert reconciliation.whatsapp_link("folio") is None
    monkeypatch.setenv("TEAM_WHATSAPP", "")
    assert reconciliation.whatsapp_link("folio") is None


def test_whatsapp_link_only_with_team_whatsapp(monkeypatch):
    monkeypatch.setenv("TEAM_WHATSAPP", "525500000000")
    link = urlparse(reconciliation.whatsapp_link("folio + 1"))
    assert link.scheme == "https" and link.netloc == "wa.me"
    assert link.path == "/525500000000"
    assert parse_qs(link.query)["text"] == ["Pago duplicado. Folio: folio + 1"]
    monkeypatch.setenv("TEAM_WHATSAPP", "invalid")
    assert reconciliation.whatsapp_link("folio") is None


def test_overpayment_visible_only_to_owner(api):
    client, application, settings = api
    business_id = make(client)
    flagged(settings, business_id)
    url = f"/api/closing/reconciliation?business_id={business_id}"
    assert other_client(application).get(url).json() == {"items": []}
    items = client.get(url).json()["items"]
    assert len(items) == 1
    assert items[0]["folio"] == f"ref-{business_id}"
    assert items[0]["amount_cents"] == 1234
    assert items[0]["status"] == "En revisión por el equipo"
    rival = other_client(application)
    rival_id = make(rival)
    flagged(settings, rival_id)
    assert rival.get(url).json() == {"items": []}
    assert client.get(f"/api/closing/reconciliation?business_id={rival_id}").json() == {"items": []}
    unprotected = legacy(settings)
    flagged(settings, unprotected)
    assert client.get(f"/api/closing/reconciliation?business_id={unprotected}").json() == {"items": []}


def test_overpayment_hidden_for_rosa(api):
    client, _, settings = api
    flagged(settings, "rosa")
    assert client.get("/api/closing/reconciliation?business_id=rosa").json() == {"items": []}


def test_other_reconciliation_is_not_called_duplicate(api):
    client, _, settings = api
    business_id = make(client)
    flagged(settings, business_id, "monto pagado 999 distinto del esperado 1234")
    assert client.get(f"/api/closing/reconciliation?business_id={business_id}").json() == {"items": []}


@pytest.mark.parametrize("reason,expected_count", [
    ("pago adicional sobre la parte 2 ya pagada", 1),
    ("pago adicional sobre la parte X ya pagada", 0),
    ("pago adicional sobre la parte 2 ya pagada extra", 0),
    ("parte 2: monto pagado 100 distinto del esperado 200", 0),
])
def test_split_duplicate_reason_requires_exact_match(api, reason, expected_count):
    client, _, settings = api
    business_id = make(client)
    flagged(settings, business_id, reason)
    items = client.get(f"/api/closing/reconciliation?business_id={business_id}").json()["items"]
    assert len(items) == expected_count


def test_simulated_duplicate_is_hidden_for_owner(api):
    client, _, settings = api
    business_id = make(client)
    flagged(settings, business_id)
    with connect(settings.database_path) as conn:
        conn.execute("UPDATE orders SET demo_data=1 WHERE business_id=?", (business_id,))
    assert client.get(f"/api/closing/reconciliation?business_id={business_id}").json() == {"items": []}


def test_duplicate_webhook_preserves_single_sale(api):
    client, _, settings = api
    business_id = make(client)
    response = client.post("/api/orders", headers={"Idempotency-Key": "duplicate-sale"},
                           json={"business_id": business_id, "amount_cents": 100, "concept": "Tacos"})
    assert response.status_code == 201
    order = response.json()
    with connect(settings.database_path) as conn:
        event = {"type": payments.PAYMENT_EVENT, "codiQrId": order["codi_qr_id"],
                 "amount": 1, "transactionId": "first"}
        payments.process_event(conn, "first-event", event)
        payments.process_event(conn, "extra-event", {**event, "transactionId": "second"})
        assert expenses.closing_today(conn, business_id)["confirmed_sales_cents"] == 100
        assert conn.execute("SELECT COUNT(*) FROM payments WHERE order_id=?", (order["id"],)).fetchone()[0] == 1
        conn.execute("UPDATE orders SET demo_data=0 WHERE id=?", (order["id"],))
    items = client.get(f"/api/closing/reconciliation?business_id={business_id}").json()["items"]
    assert len(items) == 1 and items[0]["amount_cents"] == 100
