import json
from datetime import UTC, datetime

import pytest
from fastapi.testclient import TestClient

from app.config import Settings, get_settings
from app.db import connect, init_db
from app.main import create_app
from app.routers.network import get_now as network_now
from app.routers.profile import get_now

NOW = datetime(2026, 11, 23, 18, tzinfo=UTC)


@pytest.fixture
def api(tmp_path, monkeypatch):
    path = str(tmp_path / "rosa.db")
    monkeypatch.setenv("DATABASE_PATH", path)
    app = create_app(web_dist=None)
    app.dependency_overrides[get_settings] = lambda: Settings(database_path=path)
    app.dependency_overrides[get_now] = lambda: NOW
    app.dependency_overrides[network_now] = lambda: NOW
    with TestClient(app) as client:  # startup seeds `rosa`
        conn = connect(path)
        init_db(conn)
        yield client, conn
        conn.close()


def test_rosa_profile_has_menu_and_description(api):
    client, _ = api
    page = client.get("/api/profile/rosa").json()
    assert page["description"] and len(page["description"]) <= 300
    assert page["cover"] in ("toldo", "maiz", "cafe", "flores")
    assert 4 <= len(page["menu"]) <= 6
    assert sum(item["featured"] for item in page["menu"]) == 1
    assert all(item["price_cents"] > 0 for item in page["menu"])
    assert page["schedule"]
    assert page["demo_data"] is True
    assert page["whatsapp"] is None


def test_rosa_profile_never_overwrites_owner_edits(api):
    client, conn = api
    edit = {"description": "Mío", "cover": "cafe", "menu": [], "whatsapp": None, "schedule": {}}
    assert client.put("/api/profile/rosa", json=edit).status_code == 403  # read-only over HTTP (HACK-100)
    client.get("/api/profile/rosa")  # creates the table and the seeded row
    conn.execute("INSERT INTO public_business_profiles(business_id,profile) VALUES ('rosa',?) "
                 "ON CONFLICT(business_id) DO UPDATE SET profile=excluded.profile", (json.dumps(edit),))
    conn.commit()
    page = client.get("/api/profile/rosa").json()
    assert page["description"] == "Mío" and page["menu"] == [] and page["cover"] == "cafe"


def test_rosa_profile_is_idempotent(api):
    client, conn = api
    first = client.get("/api/profile/rosa").json()
    assert client.get("/api/profile/rosa").json() == first
    assert conn.execute("SELECT COUNT(*) FROM public_business_profiles WHERE business_id='rosa'").fetchone()[0] == 1


def test_rosa_profile_never_exposes_clabe(api):
    client, _ = api
    text = client.get("/api/profile/rosa").text
    assert not any(word in text.lower() for word in ("clabe", "cost_cents", "address", "payout", "whatsapp\": \"5"))
    assert json.loads(text)["whatsapp"] is None
