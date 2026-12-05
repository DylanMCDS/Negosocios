from typing import Annotated, Literal

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel

from app.config import Settings, get_settings
from app.routers.orders import get_pey_client
from app.services import owner_auth, payout_accounts as svc
from app.services.orders import database, find_business
from app.services.pey import HttpPeyClient

router = APIRouter()


class PayoutAccountIn(BaseModel):
    clabe: str
    mode: Literal["simulated", "pey"] = "simulated"
    pey_bank_account_id: str | None = None


@router.put("/api/businesses/{business_id}/payout-account")
def put_payout_account(
    business_id: str, body: PayoutAccountIn, request: Request, settings: Annotated[Settings, Depends(get_settings)]
) -> dict:
    # Direct payout (mode "pey") is off by default: the adapter does not send bank_account_id this sprint (docs/PEY.md).
    if body.mode == "pey" and not settings.pey_direct_payout_enabled:
        raise HTTPException(422, svc.DIRECT_UNAVAILABLE)
    # Only the client's class matters (no API key needed): which pey client would charge this business?
    factory = request.app.dependency_overrides.get(get_pey_client)
    client_type = type(factory()) if factory else HttpPeyClient
    if body.mode == "pey" and not svc.supports_bank_account_id(client_type):
        raise HTTPException(422, svc.DIRECT_UNAVAILABLE)
    with database(settings.database_path) as conn:
        find_business(conn, business_id)
        owner_auth.require_owner(conn, request, business_id)  # rosa: read-only (403)
        try:
            return svc.save(conn, business_id, body.clabe, body.mode, body.pey_bank_account_id)
        except ValueError as error:
            raise HTTPException(422, str(error)) from None


@router.get("/api/businesses/{business_id}/payout-account")
def get_payout_account(
    business_id: str, request: Request, settings: Annotated[Settings, Depends(get_settings)]
) -> dict:
    with database(settings.database_path) as conn:
        owner_auth.require_owner(conn, request, business_id, demo_open=True)  # rosa stays readable
        account = svc.get(conn, business_id)
    if account is None:
        raise HTTPException(404, "El negocio no tiene cuenta receptora registrada")
    return account


@router.get("/api/orders/{order_id}/settlement")
def get_settlement(order_id: str, request: Request, settings: Annotated[Settings, Depends(get_settings)]) -> dict:
    owner_auth.guard_order(settings.database_path, request, order_id, demo_open=False)
    with database(settings.database_path) as conn:
        found = svc.settlement_for(conn, order_id)
    if found is None:
        raise HTTPException(404, "Orden no encontrada")
    return found
