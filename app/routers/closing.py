import sqlite3
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Request

from app.config import Settings, get_settings
from app.schemas import Closing
from app.services import expenses as svc
from app.services import owner_auth
from app.services import reconciliation
from app.services.orders import database

router = APIRouter()


@router.get("/api/closing/reconciliation")
def reconciliation_notices(business_id: str, request: Request,
                           settings: Annotated[Settings, Depends(get_settings)]) -> dict:
    with database(settings.database_path) as conn:
        return {"items": reconciliation.notices(conn, request, business_id)}


@router.get("/api/closing/today", response_model=Closing)
def closing_today(business_id: str, request: Request, settings: Annotated[Settings, Depends(get_settings)],
                  conn: sqlite3.Connection = Depends(svc.get_conn)) -> dict:
    owner_auth.guard(settings.database_path, request, business_id, demo_open=True)  # rosa stays readable
    if not svc.business_exists(conn, business_id):
        raise HTTPException(404, "negocio no encontrado")
    return svc.closing_today(conn, business_id)


@router.post("/api/demo/seed")
def seed(conn: sqlite3.Connection = Depends(svc.get_conn)) -> dict:
    if not get_settings().demo_endpoints_enabled:
        raise HTTPException(404, "no encontrado")
    return svc.seed_demo(conn)
