"""Push admission in SQLite; all counters reset when the database is reset.

A reservation is committed before pey, including ambiguous provider failures.
Only keyed hashes and last four digits are persisted, never the full phone/IP.
"""
import hashlib
import hmac
import ipaddress
import math
import re
import unicodedata
from datetime import UTC, datetime

from fastapi import HTTPException, Request

from app.services import splits

CONCEPT = "Negosocios · Pago"
EXPIRATION_SECONDS = 360
NEAR_EXPIRY = "Este cobro ya casi vence. Pídele al negocio uno nuevo, o paga con el QR."
LIMIT = "Se alcanzó el límite de solicitudes al celular. Mientras, puedes pagar con el QR."


def now() -> datetime:
    return datetime.now(UTC)


def phone_hash(phone: str, secret: str) -> str:
    return hmac.new(secret.encode(), phone.encode(), hashlib.sha256).hexdigest()


def client_ip(request: Request, trusted_proxy_hops: int) -> str:
    """Walk from the right past trusted proxies, ignoring client-supplied prefixes.

    Render sends X-Forwarded-For: <client>, <Cloudflare edge>, <internal 10.x>;
    request.client.host is another internal peer. Both proxy entries can rotate,
    so production uses two trusted hops to select the client at forwarded[-3].
    Missing or invalid client entries fall back to the connecting peer.
    """
    peer = request.client.host if request.client else "unknown"
    if trusted_proxy_hops <= 0:
        return peer
    forwarded = request.headers.get("x-forwarded-for", "").split(",")
    if len(forwarded) <= trusted_proxy_hops:
        return peer
    candidate = forwarded[-1 - trusted_proxy_hops].strip()
    try:
        return str(ipaddress.ip_address(candidate))
    except ValueError:
        return peer


def sanitize_concept(concept: str) -> str:
    plain = "".join(c for c in unicodedata.normalize("NFKD", concept) if not unicodedata.combining(c))
    unsafe = r"@|\d{6}|(?:https?|www)[:.]|://|\b[\w-]+\.[a-z]{2,}(?:\b|/)|\b(?:bbva|banamex|citibanamex|santander|banorte|hsbc|scotiabank|banco\s+azteca|bancoppel|inbursa)\b"
    return CONCEPT if re.search(unsafe, plain, re.IGNORECASE) else concept


def require_eligible(conn, order, stamp: float) -> None:
    if (order.status != "pending" or splits.is_split(conn, order.id)
            or (order.expires_at is not None and order.expires_at.timestamp() - stamp < EXPIRATION_SECONDS)):
        raise HTTPException(409, NEAR_EXPIRY)


def extend_live(conn, reservation_id: int) -> None:
    # Count from the response too: latency must never free a still-live push.
    conn.execute("UPDATE push_reservations SET live_until = MAX(live_until, ?) WHERE id = ?",
                 (now().timestamp() + EXPIRATION_SECONDS, reservation_id))


def reserve(conn, order_id: str, phone: str, ip: str, settings):
    """Check and reserve atomically; rejected requests spend no buckets.

    IP cap intentionally precedes the order lookup; a live retry precedes phone
    and business limits and returns its status without another reservation.
    """
    from app.services import orders

    hashed = phone_hash(phone, settings.require_push_secret())
    ip_hash = phone_hash("ip:" + ip, settings.require_push_secret())
    conn.execute("BEGIN IMMEDIATE")
    try:
        stamp = now().timestamp()
        def total(where, args):
            return conn.execute("SELECT COUNT(*) FROM push_reservations WHERE " + where, args).fetchone()[0]

        if total("ip_hash = ? AND created_at > ?", (ip_hash, stamp - 3600)) >= settings.push_per_ip_hour:
            raise HTTPException(429, LIMIT)
        order = orders.find_order(conn, order_id)
        require_eligible(conn, order, stamp)
        live = conn.execute(
            "SELECT phone_hash, live_until FROM push_reservations WHERE order_id = ? AND live_until > ?"
            " ORDER BY live_until DESC LIMIT 1", (order_id, stamp)).fetchone()
        if live:
            seconds = math.ceil(live["live_until"] - stamp)
            if hmac.compare_digest(live["phone_hash"], hashed):
                conn.rollback()
                return order, {"already_sent": True, "seconds_left": seconds}, None
            raise HTTPException(409, "Alguien ya está pagando este cobro. Si nadie lo aprueba, se libera en "
                                f"{math.ceil(seconds / 60)} min. Mientras, puedes pagar con el QR.")
        if total("phone_hash = ? AND created_at > ?", (hashed, stamp - 3600)) >= settings.push_per_number_hour:
            raise HTTPException(429, LIMIT)
        paid = conn.execute("SELECT 1 FROM orders WHERE business_id = ? AND status = 'paid' LIMIT 1",
                            (order.business_id,)).fetchone()
        if not paid and total("business_id = ? AND created_at > ?", (order.business_id, stamp - 86400)) >= settings.push_new_business_day:
            raise HTTPException(429, LIMIT)
        if order.business_id == "rosa" and total("business_id = 'rosa' AND created_at > ?", (stamp - 3600,)) >= settings.push_rosa_hour:
            raise HTTPException(429, LIMIT)
        if (total("created_at > ?", (stamp - 3600,)) >= settings.push_global_hour
                or total("created_at > ?", (stamp - 86400,)) >= settings.push_global_day):
            raise HTTPException(429, LIMIT)
        inserted = conn.execute("INSERT INTO push_reservations (order_id,business_id,phone_hash,phone_last4,ip_hash,created_at,live_until)"
                     " VALUES (?,?,?,?,?,?,?)",
                     (order.id, order.business_id, hashed, phone[-4:], ip_hash, stamp, stamp + EXPIRATION_SECONDS))
        conn.commit()
        return order, None, inserted.lastrowid
    except BaseException:
        conn.rollback()
        raise
