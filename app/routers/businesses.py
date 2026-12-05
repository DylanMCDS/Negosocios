from datetime import datetime
from typing import Annotated
from uuid import uuid4

from fastapi import APIRouter, Depends, Request, Response
from pydantic import Field

from app.config import Settings, get_settings
from app.schemas import Business, Contract
from app.services import owner_auth
from app.services.orders import database, find_business

router = APIRouter()


class BusinessCreate(Contract):
    name: Annotated[str, Field(min_length=1)]
    category: Annotated[str, Field(min_length=1)]
    zone: Annotated[str, Field(min_length=1)]
    temporary_location: str | None = None
    location_expires_at: datetime | None = None


@router.post("/api/businesses", status_code=201, response_model=Business)
def create_business(body: BusinessCreate, request: Request, response: Response,
                    settings: Annotated[Settings, Depends(get_settings)]):
    business = Business(id=str(uuid4()), **body.model_dump())
    values = business.model_dump(mode="json")
    key = owner_auth.new_key()
    values["owner_key_hash"] = owner_auth.hash_key(key)
    columns = list(values)
    with database(settings.database_path) as conn:
        owner_auth.ensure_owner_column(conn)
        conn.execute("BEGIN IMMEDIATE")
        try:
            owner_auth.check_creation_cap(conn, request, settings)
            conn.execute(
                f"INSERT INTO businesses ({','.join(columns)}) VALUES ({','.join('?' for _ in columns)})",
                list(values.values()),
            )
        except BaseException:
            conn.rollback()
            raise
        conn.commit()
    owner_auth.set_cookie(response, business.id, key, settings)
    return business


@router.post("/api/businesses/{business_id}/claim")
def claim_business(business_id: str, response: Response, settings: Annotated[Settings, Depends(get_settings)]):
    with database(settings.database_path) as conn:
        owner_auth.ensure_owner_column(conn)
        conn.execute("BEGIN IMMEDIATE")
        try:
            return owner_auth.claim(conn, response, business_id, settings)
        except BaseException:
            conn.rollback()
            raise


@router.get("/api/businesses/{business_id}/owner-status")
def owner_status(business_id: str, request: Request, settings: Annotated[Settings, Depends(get_settings)]):
    with database(settings.database_path) as conn:
        return owner_auth.owner_status(conn, request, business_id)


@router.get("/api/businesses/{business_id}", response_model=Business)
def get_business(business_id: str, settings: Annotated[Settings, Depends(get_settings)]):
    with database(settings.database_path) as conn:
        return find_business(conn, business_id)
