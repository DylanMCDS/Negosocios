"""Owner key per business: an HttpOnly cookie `owner_<business_id>`; only its SHA-256 lives in the database.

A business with owner_key_hash NULL stays open (as before). `rosa` is the shared demo: it can never be claimed and
its point settings can never change, but anyone may create and attach orders there.
"""
import hashlib
import hmac
import secrets
import sqlite3
import time

from fastapi import HTTPException, Request, Response

from app.config import Settings
from app.services.push_guard import client_ip

DEMO_ID = "rosa"
COOKIE_MAX_AGE = 31536000
T401 = ("Solo el dueño del puesto puede hacer esto, desde el celular donde lo creó. "
        "Si cambiaste de celular, toca «Crear mi negocio» y arma tu puesto otra vez.")
T403 = "Este puesto es de otra persona. Abre el tuyo desde el celular donde lo creaste."
T403_ROSA = "Este es el puesto de ejemplo. Aquí no se puede cambiar eso. Crea el tuyo."
T409 = "Este puesto ya está protegido. Si es tuyo, ábrelo desde el celular donde lo protegiste."
T429 = "Ya se crearon varios puestos desde aquí. Espera una hora y vuelve a intentar."


def ensure_owner_column(conn: sqlite3.Connection) -> None:
    """Idempotent; db.py stays untouched. Also the table that counts business creations per IP."""
    columns = {row[1] for row in conn.execute("PRAGMA table_info(businesses)")}
    if "owner_key_hash" not in columns:
        try:
            conn.execute("ALTER TABLE businesses ADD COLUMN owner_key_hash TEXT")
        except sqlite3.OperationalError as error:  # another worker added it first
            if "duplicate column" not in str(error):
                raise
    conn.execute("CREATE TABLE IF NOT EXISTS business_creations (ip_hash TEXT NOT NULL, created_at REAL NOT NULL)")
    conn.execute("CREATE INDEX IF NOT EXISTS business_creations_ip ON business_creations (ip_hash, created_at)")


def hash_key(key: str) -> str:
    return hashlib.sha256(key.encode()).hexdigest()


def new_key() -> str:
    return secrets.token_urlsafe(32)


def cookie_name(business_id: str) -> str:
    return f"owner_{business_id}"


def set_cookie(response: Response, business_id: str, key: str, settings: Settings) -> None:
    response.set_cookie(cookie_name(business_id), key, max_age=COOKIE_MAX_AGE, path="/", httponly=True,
                        samesite="lax", secure=settings.cookie_secure)


def check_creation_cap(conn: sqlite3.Connection, request: Request, settings: Settings) -> None:
    """Count this attempt and refuse the one past the hourly cap (same transaction as the insert)."""
    ip = hashlib.sha256(client_ip(request, settings.trusted_proxy_hops).encode()).hexdigest()
    now = time.time()
    conn.execute("DELETE FROM business_creations WHERE created_at < ?", (now - 3600,))
    used = conn.execute("SELECT COUNT(*) FROM business_creations WHERE ip_hash = ? AND created_at > ?",
                        (ip, now - 3600)).fetchone()[0]
    if used >= settings.business_create_per_hour:
        raise HTTPException(429, T429)
    conn.execute("INSERT INTO business_creations(ip_hash, created_at) VALUES (?, ?)", (ip, now))


def _stored_hash(conn: sqlite3.Connection, business_id: str) -> str | None:
    ensure_owner_column(conn)
    row = conn.execute("SELECT owner_key_hash FROM businesses WHERE id = ?", (business_id,)).fetchone()
    if row is None:
        raise HTTPException(404, "Negocio no encontrado")
    return row[0]


def _matches(request: Request, business_id: str, stored: str) -> bool:
    key = request.cookies.get(cookie_name(business_id))
    return bool(key) and hmac.compare_digest(hash_key(key), stored)


def owner_status(conn: sqlite3.Connection, request: Request, business_id: str) -> dict:
    stored = _stored_hash(conn, business_id)
    if business_id == DEMO_ID:
        return {"protected": True, "is_owner": False}
    return {"protected": stored is not None, "is_owner": stored is not None and _matches(request, business_id, stored)}


def require_owner(conn: sqlite3.Connection, request: Request, business_id: str, *, demo_open: bool = False) -> None:
    """401 without a key, 403 with another business's key. demo_open lets `rosa` through (orders only)."""
    stored = _stored_hash(conn, business_id)
    if business_id == DEMO_ID:
        if demo_open:
            return
        raise HTTPException(403, T403_ROSA)
    if stored is None or _matches(request, business_id, stored):
        return
    if any(name.startswith("owner_") for name in request.cookies):
        raise HTTPException(403, T403)
    raise HTTPException(401, T401)


def claim(conn: sqlite3.Connection, response: Response, business_id: str, settings: Settings) -> dict:
    stored = _stored_hash(conn, business_id)
    if business_id == DEMO_ID:
        raise HTTPException(403, T403_ROSA)
    key = new_key()
    cursor = conn.execute("UPDATE businesses SET owner_key_hash = ? WHERE id = ? AND owner_key_hash IS NULL",
                          (hash_key(key), business_id))
    if stored is not None or cursor.rowcount == 0:
        raise HTTPException(409, T409)
    conn.commit()
    set_cookie(response, business_id, key, settings)
    return {"protected": True, "is_owner": True}


def guard(path: str, request: Request, business_id: str, *, demo_open: bool = False) -> None:
    from app.services.orders import database  # local: orders imports nothing from here

    with database(path) as conn:
        require_owner(conn, request, business_id, demo_open=demo_open)


def guard_point(path: str, request: Request, point_id: str, *, demo_open: bool = False) -> None:
    """The business that counts is the point's own. An unknown point falls through to its usual 404."""
    from app.services.orders import database

    with database(path) as conn:
        try:
            row = conn.execute("SELECT business_id FROM points WHERE id = ?", (point_id,)).fetchone()
        except sqlite3.OperationalError:  # the points table does not exist yet
            row = None
        if row is not None:
            require_owner(conn, request, row[0], demo_open=demo_open)


T404_ORDER = "No encontramos ese cobro. Puede que no sea de tu puesto."


def guard_order(path: str, request: Request, order_id: str, *, demo_open: bool = True) -> None:
    """Missing order, no cookie and another owner's cookie all answer the same 404, so ids leak nothing."""
    from app.services.orders import database

    with database(path) as conn:
        row = conn.execute("SELECT business_id FROM orders WHERE id = ?", (order_id,)).fetchone()
        if row is None:
            raise HTTPException(404, T404_ORDER)
        try:
            require_owner(conn, request, row[0], demo_open=demo_open)
        except HTTPException as error:
            if error.status_code in (401, 403):
                raise HTTPException(404, T404_ORDER) from None
            raise
