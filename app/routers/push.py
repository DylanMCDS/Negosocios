import re
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, ConfigDict

from app.config import Settings, get_settings
from app.routers.orders import get_pey_client
from app.services import orders, payments, push_guard
from app.services.pey import PeyClient, PeyError

router = APIRouter()


class PushRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    phone: str


PUSH_UNAVAILABLE = "Por ahora no se puede pedir el pago al celular. Paga con el QR desde otro celular o con tu app del banco."


def require_push_enabled(settings: Annotated[Settings, Depends(get_settings)]) -> None:
    if not settings.push_enabled:
        raise HTTPException(503, PUSH_UNAVAILABLE)
    try:
        settings.require_push_secret()  # fail closed: no PUSH_HASH_SECRET, no push
    except RuntimeError:
        raise HTTPException(503, PUSH_UNAVAILABLE) from None


@router.post("/api/orders/{order_id}/push", dependencies=[Depends(require_push_enabled)])
def send_push(order_id: str, body: PushRequest, request: Request, settings: Annotated[Settings, Depends(get_settings)],
              pey: Annotated[PeyClient, Depends(get_pey_client)]):
    if not re.fullmatch(r"[0-9]{10}", body.phone):
        raise HTTPException(422, "El celular debe tener 10 dígitos, sin espacios ni lada")
    with orders.database(settings.database_path) as conn:
        # IP admission must precede reference lookup; reserve rechecks atomically.
        ip = push_guard.client_ip(request, settings.trusted_proxy_hops)
        ip_hash = push_guard.phone_hash("ip:" + ip, settings.require_push_secret())
        count = conn.execute("SELECT COUNT(*) FROM push_reservations WHERE ip_hash=? AND created_at>?",
                             (ip_hash, push_guard.now().timestamp() - 3600)).fetchone()[0]
        if count >= settings.push_per_ip_hour:
            raise HTTPException(429, push_guard.LIMIT)
        order_id = orders.public_order(conn, order_id, ref_only=True).id
        order, status, reservation_id = push_guard.reserve(
            conn, order_id, body.phone, ip, settings)
        if status is not None:
            return status
        # The reservation already counts. Hold a new write transaction until the
        # provider transaction mapping exists, so an early webhook waits for it.
        conn.execute("BEGIN IMMEDIATE")
        try:
            order = orders.find_order(conn, order_id)
            push_guard.require_eligible(conn, order, push_guard.now().timestamp())
        except HTTPException:
            # Eligibility changed before sending: no provider call, no spent quota.
            conn.execute("DELETE FROM push_reservations WHERE id = ?", (reservation_id,))
            conn.commit()
            raise
        try:
            result = pey.create_push(body.phone, order.amount_cents / 100, push_guard.CONCEPT, order.id)
        except PeyError:
            push_guard.extend_live(conn, reservation_id)
            conn.commit()  # An ambiguous failure still spends quota and exclusivity.
            raise HTTPException(502, "No pudimos enviar el cobro al celular") from None
        push_guard.extend_live(conn, reservation_id)
        payments.record_push(conn, order.id, result.transaction_id, result.codi_id, body.phone)
        conn.commit()
    return {"sent": True, "transaction_id": result.transaction_id, "phone_last4": body.phone[-4:]}
