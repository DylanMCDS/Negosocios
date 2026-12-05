"""Order persistence and single-request QR creation for the prototype.

The SQLite write lock spans the provider request to serialize idempotent retries.
A provider timeout is ambiguous: inspect pey before retrying a failed creation.
"""
import secrets
import sqlite3
from contextlib import contextmanager
from datetime import UTC, datetime, timedelta
from pathlib import Path

from fastapi import HTTPException

from app.db import connect, init_db
from app.schemas import Business, Order, OrderCreate
from app.services import payout_accounts, push_guard
from app.services.pey import FakePeyClient, PeyClient, PeyError


@contextmanager
def database(path: str):
    """Open and close inside the sync route's thread; init precedes transactions."""
    Path(path).parent.mkdir(parents=True, exist_ok=True)
    conn = connect(path)
    try:
        init_db(conn)
        yield conn
    except sqlite3.OperationalError as error:
        if "locked" in str(error):
            raise HTTPException(503, "Cobro en proceso; reintenta con la misma clave") from None
        raise
    finally:
        conn.close()


def find_business(conn, business_id: str) -> Business:
    row = conn.execute("SELECT * FROM businesses WHERE id = ?", (business_id,)).fetchone()
    if row is None:
        raise HTTPException(404, "Negocio no encontrado")
    return Business.model_validate({k: row[k] for k in row.keys() if k != "owner_key_hash"})  # never expose the hash


def find_order(conn, order_id: str) -> Order:
    row = conn.execute("SELECT * FROM orders WHERE id = ?", (order_id,)).fetchone()
    if row is None:
        raise HTTPException(404, "Orden no encontrada")
    return Order.model_validate(dict(row))


def migrate_public_refs(conn):
    """Atomic one-time backfill; later explicit NULL fixtures remain compatible."""
    conn.execute("BEGIN IMMEDIATE")
    try:
        columns = {row[1] for row in conn.execute("PRAGMA table_info(orders)")}
        if "public_ref" not in columns:
            conn.execute("ALTER TABLE orders ADD COLUMN public_ref TEXT")
            for row in conn.execute("SELECT id FROM orders").fetchall():
                conn.execute("UPDATE orders SET public_ref=? WHERE id=?", (secrets.token_urlsafe(16), row[0]))
        conn.execute("CREATE UNIQUE INDEX IF NOT EXISTS orders_public_ref ON orders(public_ref)")
        conn.commit()
    except Exception:
        conn.rollback()
        raise


def public_order(conn, ref: str, request=None, *, ref_only=False) -> Order:
    row = conn.execute("SELECT * FROM orders WHERE public_ref=?", (ref,)).fetchone()
    if row is not None:
        return Order.model_validate(dict(row))
    order = find_order(conn, ref)
    if order.public_ref is None:
        return order  # Explicit legacy fixtures only; migration backfills old databases.
    if request is not None and not ref_only:
        from app.services.owner_auth import owner_status
        if owner_status(conn, request, order.business_id)["is_owner"]:
            return order
    raise HTTPException(404, "Orden no encontrada")


def create_order(conn, body: OrderCreate, key: str, pey: PeyClient) -> tuple[Order, bool]:
    conn.execute("BEGIN IMMEDIATE")
    find_business(conn, body.business_id)
    row = conn.execute(
        "SELECT * FROM orders WHERE business_id = ? AND idempotency_key = ?",
        (body.business_id, key),
    ).fetchone()
    if row is not None:
        existing = Order.model_validate(dict(row))
        if any(getattr(existing, field) != getattr(body, field)
               for field in ("amount_cents", "concept", "currency")):
            raise HTTPException(409, "La clave ya corresponde a otro cobro")
        return existing, False

    # Legacy demo IDs are text. Numeric IDs remain unique and fit pey's numRef.
    number = conn.execute("""SELECT COALESCE(MAX(CASE
        WHEN id NOT GLOB '*[^0-9]*' THEN CAST(id AS INTEGER) ELSE 0 END), 0) + 1
        FROM orders""").fetchone()[0]
    if number > 9_999_999:
        raise HTTPException(503, "No hay referencias de cobro disponibles")
    order_id = str(number)
    created_at = datetime.now(UTC)
    # A business with a real pey account collects directly; everyone else uses the platform account.
    bank_account_id = payout_accounts.real_bank_account_id(conn, body.business_id)
    if bank_account_id and not payout_accounts.supports_bank_account_id(type(pey)):
        raise HTTPException(503, payout_accounts.DIRECT_UNAVAILABLE)  # never a 500 for a saved pey account
    extra = {"bank_account_id": bank_account_id} if bank_account_id else {}
    try:
        qr = pey.create_qr(body.amount_cents / 100, push_guard.sanitize_concept(body.concept), order_id, 600, **extra)
    except PeyError:
        raise HTTPException(502, "No se pudo crear el cobro; revisa pey antes de reintentar") from None
    order = Order(
        **body.model_dump(), id=order_id, public_ref=secrets.token_urlsafe(16), idempotency_key=key,
        codi_qr_id=qr.id, qr_string=qr.qr_string, created_at=created_at,
        expires_at=created_at + timedelta(seconds=600),
        demo_data=isinstance(pey, FakePeyClient),
    )
    values = order.model_dump(mode="json")
    columns = list(values)
    conn.execute(
        f"INSERT INTO orders ({','.join(columns)}) VALUES ({','.join('?' for _ in columns)})",
        list(values.values()),
    )
    payout_accounts.record_settlement(conn, order_id, bank_account_id)
    conn.commit()
    return order, True
