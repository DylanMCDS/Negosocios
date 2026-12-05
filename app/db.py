"""SQLite schema only; callers own transactions and payment reconciliation."""
import os
import sqlite3
import threading
from os import PathLike

_init_lock = threading.Lock()
_initialized: set[tuple[str, int]] = set()


def connect(path: str | PathLike[str]) -> sqlite3.Connection:
    # One connection per request, but FastAPI may open and close a sync dependency in different threads.
    conn = sqlite3.connect(path, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA busy_timeout = 15000")  # first: every later statement waits for locks
    conn.execute("PRAGMA journal_mode = WAL")  # readers do not block the writer
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def _schema_key(conn: sqlite3.Connection) -> tuple[str, int] | None:
    file = next((row[2] for row in conn.execute("PRAGMA database_list") if row[1] == "main"), "")
    try:
        return (os.path.realpath(file), os.stat(file).st_ino) if file else None
    except OSError:
        return None


def init_db(conn: sqlite3.Connection) -> None:
    """Create the schema once per process and database file (a recreated file gets it again)."""
    with _init_lock:
        key = _schema_key(conn)
        if key in _initialized:
            return
        _create_schema(conn)
        from app.services.orders import migrate_public_refs
        migrate_public_refs(conn)
        key = _schema_key(conn)
        if key is not None:
            _initialized.add(key)


def _create_schema(conn: sqlite3.Connection) -> None:
    """executescript commits pending transactions."""
    conn.executescript("""
        CREATE TABLE IF NOT EXISTS businesses (
            id TEXT PRIMARY KEY NOT NULL,
            name TEXT NOT NULL, category TEXT NOT NULL, zone TEXT NOT NULL,
            temporary_location TEXT, location_expires_at TEXT,
            demo_data INTEGER NOT NULL DEFAULT 0 CHECK (demo_data IN (0, 1))
        );
        CREATE TABLE IF NOT EXISTS orders (
            id TEXT PRIMARY KEY NOT NULL,
            business_id TEXT NOT NULL REFERENCES businesses(id),
            amount_cents INTEGER NOT NULL CHECK (typeof(amount_cents) = 'integer' AND amount_cents > 0),
            currency TEXT NOT NULL DEFAULT 'MXN' CHECK (currency = 'MXN'),
            concept TEXT NOT NULL CHECK (length(concept) BETWEEN 1 AND 40),
            status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'expired', 'failed')),
            idempotency_key TEXT NOT NULL, codi_qr_id TEXT UNIQUE, qr_string TEXT,
            created_at TEXT NOT NULL, expires_at TEXT, paid_at TEXT,
            reconciliation_required INTEGER NOT NULL DEFAULT 0 CHECK (reconciliation_required IN (0, 1)),
            reconciliation_reason TEXT,
            demo_data INTEGER NOT NULL DEFAULT 0 CHECK (demo_data IN (0, 1)),
            UNIQUE (business_id, idempotency_key)
        );
        CREATE TABLE IF NOT EXISTS webhook_events (
            webhook_id TEXT PRIMARY KEY NOT NULL,
            order_id TEXT REFERENCES orders(id), event_type TEXT,
            received_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS payments (
            id TEXT PRIMARY KEY NOT NULL,
            order_id TEXT NOT NULL REFERENCES orders(id),
            codi_qr_id TEXT NOT NULL, transaction_id TEXT NOT NULL UNIQUE,
            webhook_id TEXT NOT NULL UNIQUE REFERENCES webhook_events(webhook_id),
            amount_cents INTEGER NOT NULL CHECK (typeof(amount_cents) = 'integer' AND amount_cents > 0),
            currency TEXT NOT NULL DEFAULT 'MXN' CHECK (currency = 'MXN'),
            paid_at TEXT NOT NULL,
            demo_data INTEGER NOT NULL DEFAULT 0 CHECK (demo_data IN (0, 1))
        );
        -- Attempts survive provider failures; resetting SQLite resets these quotas.
        CREATE TABLE IF NOT EXISTS push_reservations (
            id INTEGER PRIMARY KEY,
            order_id TEXT NOT NULL, business_id TEXT NOT NULL,
            phone_hash TEXT NOT NULL, phone_last4 TEXT NOT NULL,
            ip_hash TEXT NOT NULL, created_at REAL NOT NULL, live_until REAL NOT NULL
        );
        CREATE INDEX IF NOT EXISTS push_phone_time ON push_reservations (phone_hash, created_at);
        CREATE INDEX IF NOT EXISTS push_ip_time ON push_reservations (ip_hash, created_at);
        CREATE INDEX IF NOT EXISTS push_business_time ON push_reservations (business_id, created_at);
        CREATE INDEX IF NOT EXISTS push_order_live ON push_reservations (order_id, live_until);
        CREATE INDEX IF NOT EXISTS push_time ON push_reservations (created_at);
        CREATE TABLE IF NOT EXISTS expenses (
            id TEXT PRIMARY KEY NOT NULL,
            business_id TEXT NOT NULL REFERENCES businesses(id),
            amount_cents INTEGER NOT NULL CHECK (typeof(amount_cents) = 'integer' AND amount_cents > 0),
            currency TEXT NOT NULL DEFAULT 'MXN' CHECK (currency = 'MXN'),
            category TEXT NOT NULL, date TEXT NOT NULL,
            source TEXT NOT NULL DEFAULT 'manual' CHECK (source IN ('voice', 'manual')),
            description TEXT NOT NULL DEFAULT '',
            demo_data INTEGER NOT NULL DEFAULT 0 CHECK (demo_data IN (0, 1))
        );
    """)
