from datetime import UTC, datetime
from typing import Annotated

from fastapi import APIRouter, Depends, Header, HTTPException, Request, Response

from app.config import Settings, get_settings
from app.schemas import Business, Contract, Order, OrderCreate
from app.services import orders, owner_auth
from app.services.pey import HttpPeyClient, PeyClient

router = APIRouter()


def get_pey_client(settings: Annotated[Settings, Depends(get_settings)]) -> PeyClient:
    if not settings.pey_api_key:
        raise HTTPException(502, "Servicio de cobro no configurado")
    return HttpPeyClient(settings.pey_api_key)


def get_now():
    return datetime.now(UTC)


class OrderDetail(Contract):
    order: Order
    business: Business


@router.post("/api/orders", status_code=201, response_model=Order)
def create_order(
    body: OrderCreate, request: Request, response: Response,
    idempotency_key: Annotated[str, Header(min_length=1)],
    settings: Annotated[Settings, Depends(get_settings)],
    pey: Annotated[PeyClient, Depends(get_pey_client)],
):
    if body.amount_cents > settings.max_charge_cents:
        dollars = f"${settings.max_charge_cents / 100:.2f}"
        raise HTTPException(422, f"En esta demo solo se puede cobrar hasta {dollars}. "
                                 f"Pon un monto de {dollars} o menos.")
    with orders.database(settings.database_path) as conn:
        owner_auth.require_owner(conn, request, body.business_id, demo_open=True)
        order, created = orders.create_order(conn, body, idempotency_key, pey)
    response.status_code = 201 if created else 200
    return order


@router.get("/api/orders/{order_id}")
def get_order(order_id: str, request: Request, settings: Annotated[Settings, Depends(get_settings)],
              now: Annotated[datetime, Depends(get_now)]):
    with orders.database(settings.database_path) as conn:
        order = orders.public_order(conn, order_id, request)
        business = orders.find_business(conn, order.business_id)
        is_owner = order.public_ref is None or owner_auth.owner_status(conn, request, order.business_id)["is_owner"]
        shown = order.model_copy(update={"status": "expired"}) if _is_stale(order.status, order.expires_at, now) else order
        if is_owner:
            return OrderDetail(order=shown, business=business)
        public = shown.model_dump(include={"public_ref", "business_id", "amount_cents", "concept", "currency",
                                           "status", "qr_string", "created_at", "expires_at", "paid_at", "demo_data"})
        return {"order": public | {"id": order.public_ref}, "business": business}


def _is_stale(status, expires_at, now: datetime) -> bool:
    if status != "pending" or expires_at is None:
        return False
    expires_at = expires_at if expires_at.tzinfo is not None else expires_at.replace(tzinfo=UTC)
    return expires_at <= now
