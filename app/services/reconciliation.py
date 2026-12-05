"""Read-only owner notices for duplicate payments."""
import os
import re
from urllib.parse import urlencode

from app.services import owner_auth


def whatsapp_link(folio: str) -> str | None:
    number = os.getenv("TEAM_WHATSAPP", "").strip()
    if not re.fullmatch(r"[0-9]{10,15}", number):
        return None
    return f"https://wa.me/{number}?{urlencode({'text': f'Pago duplicado. Folio: {folio}'})}"


def notices(conn, request, business_id: str) -> list[dict]:
    if business_id == "rosa" or not owner_auth.owner_status(conn, request, business_id)["is_owner"]:
        return []
    items = []
    for row in conn.execute(
        "SELECT public_ref, amount_cents, reconciliation_reason FROM orders "
        "WHERE business_id = ? AND status = 'paid' AND reconciliation_required = 1 AND demo_data = 0",
        (business_id,),
    ):
        reason = row["reconciliation_reason"] or ""
        duplicate = reason == "pago adicional sobre una orden ya pagada" or re.fullmatch(
            r"pago adicional sobre la parte [0-9]+ ya pagada", reason)
        if duplicate and row["public_ref"]:
            folio = row["public_ref"]
            items.append({"folio": folio, "amount_cents": row["amount_cents"],
                          "status": "En revisión por el equipo", "whatsapp_url": whatsapp_link(folio)})
    return items
