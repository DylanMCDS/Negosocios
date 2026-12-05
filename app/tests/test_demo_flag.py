import pytest
from fastapi.testclient import TestClient

from app.db import connect, init_db
from app.main import create_app


@pytest.fixture
def env(tmp_path, monkeypatch):
    path = tmp_path / "demo.db"
    monkeypatch.setenv("DATABASE_PATH", str(path))
    conn = connect(path)
    init_db(conn)
    conn.execute("INSERT INTO businesses (id, name, category, zone) VALUES ('b1', 'N', 'C', 'Z')")
    conn.commit()
    yield TestClient(create_app(web_dist=None)), conn
    conn.close()


@pytest.mark.parametrize("flag", [None, "false"])
def test_demo_seed_disabled_by_default(env, monkeypatch, flag):
    client, conn = env
    monkeypatch.delenv("DEMO_ENDPOINTS_ENABLED", raising=False)
    if flag is not None:
        monkeypatch.setenv("DEMO_ENDPOINTS_ENABLED", flag)
    response = client.post("/api/demo/seed")
    assert response.status_code == 404
    assert conn.execute("SELECT COUNT(*) FROM businesses").fetchone()[0] == 1
    assert conn.execute("SELECT COUNT(*) FROM orders").fetchone()[0] == 0
    assert conn.execute("SELECT COUNT(*) FROM expenses").fetchone()[0] == 0


@pytest.mark.parametrize("flag", [None, "false"])
def test_demo_history_disabled_by_default(env, monkeypatch, flag):
    client, conn = env
    monkeypatch.delenv("DEMO_ENDPOINTS_ENABLED", raising=False)
    if flag is not None:
        monkeypatch.setenv("DEMO_ENDPOINTS_ENABLED", flag)
    response = client.post("/api/recommendations/demo-history", params={"business_id": "b1"})
    assert response.status_code == 404
    assert conn.execute("SELECT COUNT(*) FROM expenses").fetchone()[0] == 0


def test_demo_endpoints_work_when_flag_on(env, monkeypatch):
    client, conn = env
    monkeypatch.setenv("DEMO_ENDPOINTS_ENABLED", "true")
    for _ in range(2):
        response = client.post("/api/demo/seed")
        assert response.status_code == 200
        assert response.json() == {"demo_data": True, "business_id": "rosa"}
    assert conn.execute("SELECT COUNT(*) FROM orders").fetchone()[0] == 3
    response = client.post("/api/recommendations/demo-history", params={"business_id": "b1"})
    assert response.status_code == 200
    assert response.json()["demo_data"] is True
    assert response.json()["inserted"] > 0
    assert conn.execute("SELECT COUNT(*) FROM expenses WHERE business_id = 'b1'").fetchone()[0] == response.json()["inserted"]
    repeated = client.post("/api/recommendations/demo-history", params={"business_id": "b1"})
    assert repeated.status_code == 200
    assert repeated.json() == {"demo_data": True, "inserted": 0}
