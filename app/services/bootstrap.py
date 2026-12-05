"""Insert-only demo bootstrap for the ephemeral database and printed point links."""
import json
from pathlib import Path

from app.services.points import points_db

FIXTURE = Path(__file__).resolve().parent.parent / "fixtures" / "demo_day.json"
DEMO_POINTS = (
    ("rosa-caja", "rosa", "cashier", "Caja", "cash", "current"),
    ("rosa-mesa-1", "rosa", "table", "Mesa 1", "table", "assigned"),
    ("rosa-mesa-2", "rosa", "table", "Mesa 2", "table", "assigned"),
)


def ensure_demo_business(database_path: str) -> bool:
    """Create the demo business from the fixture if missing. Never overwrites; returns True if created."""
    business = json.loads(FIXTURE.read_text(encoding="utf-8"))["business"]
    with points_db(database_path) as conn, conn:
        conn.execute("BEGIN IMMEDIATE")
        cursor = conn.execute(
            "INSERT OR IGNORE INTO businesses (id, name, category, zone, temporary_location, location_expires_at, demo_data)"
            " VALUES (:id, :name, :category, :zone, :temporary_location, :location_expires_at, 1)",
            business,
        )
        created = cursor.rowcount == 1
        # IDs are public sticker destinations: keep them stable across empty deploys.
        conn.executemany(
            "INSERT OR IGNORE INTO points (id, business_id, kind, label, icon, target) VALUES (?,?,?,?,?,?)",
            DEMO_POINTS,
        )
        return created
