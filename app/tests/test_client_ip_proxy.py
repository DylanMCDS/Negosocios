"""Proxy IP admission regressions using real requests, SQLite and the offline Fake."""
from pathlib import Path
import re

import pytest
from fastapi.testclient import TestClient
from starlette.requests import Request

from app.config import Settings, get_settings
from app.db import connect, init_db
from app.main import create_app
from app.routers.orders import get_pey_client
from app.services import push_guard
from app.services.pey import FakePeyClient

BODY = {"name": "Tacos", "category": "Tacos", "zone": "Tianguis"}
T429 = "Ya se crearon varios puestos desde aquí. Espera una hora y vuelve a intentar."
CLIENT_IP = "203.0.113.20"


def request(header=None, **extra):
    headers = {"x-forwarded-for": header} if header is not None else {}
    headers.update(extra)
    return Request({"type": "http", "headers": [(k.encode(), v.encode()) for k, v in headers.items()],
                    "client": ("10.0.0.9", 1234)})


def render_header(index, ip=CLIENT_IP, prefix=None):
    chain = f"{ip}, 172.70.0.{index}, 10.0.0.{index}"
    return f"{prefix}, {chain}" if prefix else chain


def test_render_shape_resolves_client_with_two_hops():
    for index in range(1, 7):
        assert push_guard.client_ip(request(render_header(index)), 2) == CLIENT_IP
    assert push_guard.client_ip(request(render_header(1, "2001:db8::1")), 2) == "2001:db8::1"


def test_render_shape_ignores_left_forged_entries():
    for prefix in ("192.0.2.1", "invalid", "192.0.2.1, 192.0.2.2"):
        assert push_guard.client_ip(request(render_header(1, prefix=prefix)), 2) == CLIENT_IP


@pytest.mark.parametrize("header,hops", [(None, 2), (CLIENT_IP, 2), ("", 2),
    ("invalid, 172.70.0.1, 10.0.0.1", 2), (CLIENT_IP, 0), (CLIENT_IP, -1)])
def test_client_ip_falls_back_to_peer_without_header(header, hops):
    assert push_guard.client_ip(request(header, **{"cf-connecting-ip": CLIENT_IP,
        "true-client-ip": CLIENT_IP, "x-real-ip": CLIENT_IP}), hops) == "10.0.0.9"


def test_dockerfile_sets_two_trusted_hops():
    dockerfile = Path(__file__).resolve().parents[2] / "Dockerfile"
    runtime = dockerfile.read_text().rsplit("FROM ", 1)[1]
    assert re.search(r"^ENV TRUSTED_PROXY_HOPS=2$", runtime, re.MULTILINE)
    assert runtime.index("ENV TRUSTED_PROXY_HOPS=2") < runtime.index("CMD ")


@pytest.fixture
def application(tmp_path):
    settings = Settings(database_path=str(tmp_path / "proxy.db"), push_hash_secret="offline-proxy-test",
                        cookie_secure=False, trusted_proxy_hops=2, push_enabled=True, push_per_ip_hour=1)
    app = create_app(web_dist=None)
    app.dependency_overrides[get_settings] = lambda: settings
    fake = FakePeyClient()
    app.dependency_overrides[get_pey_client] = lambda: fake
    conn = connect(settings.database_path)
    init_db(conn)
    conn.close()
    return app, settings, fake


def signup(app, index, ip=CLIENT_IP, prefix=None):
    with TestClient(app, client=(f"10.0.0.{index}", 1234)) as client:
        return client.post("/api/businesses", json=BODY, headers={"x-forwarded-for": render_header(index, ip, prefix)})


def test_signup_sixth_from_same_client_behind_render_is_429(application):
    app, _, _ = application
    for index in range(1, 6):
        assert signup(app, index).status_code == 201
    sixth = signup(app, 6, prefix="192.0.2.99")
    assert sixth.status_code == 429
    assert sixth.json()["detail"] == T429


def test_signup_other_client_still_allowed(application):
    app, _, _ = application
    for index in range(1, 6):
        assert signup(app, index).status_code == 201
    assert signup(app, 1, "203.0.113.21").status_code == 201


def test_push_ip_limit_counts_render_client(application):
    app, settings, fake = application
    with TestClient(app, client=("10.0.0.1", 1234)) as client:
        business = client.post("/api/businesses", json=BODY).json()["id"]
        order = client.post("/api/orders", headers={"idempotency-key": "proxy-order"},
            json={"business_id": business, "amount_cents": 10, "concept": "Tacos"})
        assert order.status_code == 201
        ref = order.json()["public_ref"]
        first = client.post(f"/api/orders/{ref}/push", json={"phone": "5512345678"},
                            headers={"x-forwarded-for": render_header(1)})
        assert first.status_code == 200
    with TestClient(app, client=("10.0.0.2", 1234)) as client:
        limited = client.post(f"/api/orders/{ref}/push", json={"phone": "5512345678"},
                              headers={"x-forwarded-for": render_header(2, prefix="192.0.2.99")})
        assert limited.status_code == 429
        assert limited.json()["detail"] == push_guard.LIMIT
    conn = connect(settings.database_path)
    row = conn.execute("SELECT ip_hash FROM push_reservations").fetchone()
    conn.close()
    assert row["ip_hash"] == push_guard.phone_hash("ip:" + CLIENT_IP, settings.push_hash_secret)
    assert len(fake.pushes) == 1
