import sqlite3
from concurrent.futures import ThreadPoolExecutor

import pytest
from fastapi.testclient import TestClient

from app import db
from app.config import Settings, get_settings
from app.main import create_app
from app.routers.orders import get_pey_client
from app.services.pey import FakePeyClient


@pytest.fixture
def api(tmp_path, monkeypatch):
    path = tmp_path / "concurrent.db"
    monkeypatch.setenv("DATABASE_PATH", str(path))
    settings = Settings(database_path=str(path))
    fake = FakePeyClient()
    application = create_app(web_dist=None)
    application.dependency_overrides[get_settings] = lambda: settings
    application.dependency_overrides[get_pey_client] = lambda: fake
    with TestClient(application) as client:
        yield client


def _run(calls):
    with ThreadPoolExecutor(max_workers=len(calls)) as pool:
        return list(pool.map(lambda call: call(), calls))


def test_concurrent_closing_reads_all_return_200(api):
    business_id = api.post("/api/businesses", json={"name": "Rosa", "category": "Tacos", "zone": "Z"}).json()["id"]
    url = f"/api/closing/today?business_id={business_id}"
    responses = _run([lambda: api.get(url)] * 20)
    assert [r.status_code for r in responses] == [200] * 20
    assert len({r.text for r in responses}) == 1


def test_concurrent_mixed_requests_do_not_fail(api):
    business_id = api.post("/api/businesses", json={"name": "Rosa", "category": "Tacos", "zone": "Z"}).json()["id"]
    closing = lambda: api.get(f"/api/closing/today?business_id={business_id}")  # noqa: E731
    profile = lambda: api.get(f"/api/profile/{business_id}")  # noqa: E731
    alliances = lambda: api.get(f"/api/alliances?business_id={business_id}")  # noqa: E731
    counter = iter(range(1000))
    order = lambda: api.post(  # noqa: E731
        "/api/orders",
        json={"business_id": business_id, "amount_cents": 1000, "concept": "Tacos"},
        headers={"Idempotency-Key": f"k-{next(counter)}"},
    )
    calls = [closing, profile, alliances, order] * 5
    responses = _run(calls)
    assert [r.status_code for r in responses if r.request.method == "GET"] == [200] * 15
    assert [r.status_code for r in responses if r.request.method == "POST"] == [201] * 5


def test_init_db_runs_once_per_process(tmp_path):
    path = tmp_path / "once.db"
    first = db.connect(path)
    db.init_db(first)
    first.execute("DROP TABLE expenses")
    first.commit()
    second = db.connect(path)
    db.init_db(second)
    tables = {row[0] for row in second.execute("SELECT name FROM sqlite_master WHERE type = 'table'")}
    assert "expenses" not in tables
    first.close()
    second.close()


def test_connection_sets_busy_timeout_before_schema_and_wal(tmp_path, monkeypatch):
    seen: list[str] = []

    class Recording(sqlite3.Connection):
        def execute(self, sql, *args):
            seen.append(sql.strip())
            return super().execute(sql, *args)

        def executescript(self, sql):
            seen.append(sql.strip())
            return super().executescript(sql)

    real = sqlite3.connect
    monkeypatch.setattr(db.sqlite3, "connect", lambda path, **kw: real(path, factory=Recording, **kw))
    conn = db.connect(tmp_path / "pragmas.db")
    db.init_db(conn)
    assert seen[0] == "PRAGMA busy_timeout = 15000"
    assert "PRAGMA journal_mode = WAL" in seen[:3]
    assert seen.index("PRAGMA busy_timeout = 15000") < next(i for i, s in enumerate(seen) if s.startswith("CREATE TABLE"))
    assert conn.execute("PRAGMA journal_mode").fetchone()[0] == "wal"
    assert conn.execute("PRAGMA foreign_keys").fetchone()[0] == 1
    conn.close()
