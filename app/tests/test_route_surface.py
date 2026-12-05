"""HACK-081: order routes and money routes require the business owner (HD-4c)."""
import inspect

from app.db import connect
from app.tests.test_owner_auth import api, make, order, other_client  # noqa: F401  (api is a fixture)

T404 = "No encontramos ese cobro. Puede que no sea de tu puesto."

# Write routes that do not call owner_auth, each with its reason.
DEMO = "demo sin cuenta de usuario"
ALLOWED = {
    "POST /api/webhooks/pey": "webhook de pey, firmado con secreto",
    "POST /api/orders/{order_id}/push": "push de pey, protegido por su propio interruptor",
    "POST /api/businesses": "crear negocio: aún no hay dueño",
    "POST /api/businesses/{business_id}/claim": "claim: así se obtiene la llave del dueño",
    "POST /api/demo/seed": "demo, apagado salvo DEMO_ENDPOINTS_ENABLED",
    "POST /api/expenses": DEMO,
    "POST /api/expenses/parse": DEMO,
    "POST /api/campaigns/simulate": DEMO,
    "POST /api/coupons/claim": DEMO,
    "POST /api/coupons/{token}/redeem": DEMO,
    "POST /api/reviews": DEMO,
    "POST /api/alliances": DEMO,
    "POST /api/alliances/{alliance_id}/accept": DEMO,
    "POST /api/alliances/{alliance_id}/quote": DEMO,
    "POST /api/recommendations/decision": DEMO,
    "POST /api/recommendations/demo-history": DEMO,
}
WRITES = {"POST", "PUT", "PATCH", "DELETE"}


def _source(route) -> str:
    try:
        return inspect.getsource(route.endpoint)
    except (OSError, TypeError):
        return ""


def _flatten(routes):
    for route in routes:
        inner = getattr(route, "original_router", None)
        if inner is not None:
            yield from _flatten(inner.routes)
        else:
            yield route


def _write_routes(application):
    for route in _flatten(application.routes):
        for method in sorted(set(getattr(route, "methods", None) or ()) & WRITES):
            yield f"{method} {route.path}", route


def test_write_route_surface_is_owner_or_allowlisted(api):
    _, application, _ = api
    seen = dict(_write_routes(application))
    unguarded = sorted(
        key for key, route in seen.items()
        if key not in ALLOWED and "owner_auth" not in _source(route) and "require_owner" not in _source(route)
    )
    assert unguarded == [], f"rutas de escritura sin dueño y fuera de la lista: {unguarded}"
    assert all(ALLOWED.values())
    stale = sorted(set(ALLOWED) - set(seen))
    assert stale == [], f"entradas de la lista sin ruta: {stale}"


def _setup(api):
    client, application, _ = api
    business_id = make(client)
    created = order(client, business_id)
    assert created.status_code == 201, created.text
    return client, other_client(application), business_id, created.json()["id"]


def test_closing_requires_owner(api, monkeypatch):
    monkeypatch.setenv("DATABASE_PATH", api[2].database_path)  # closing reads its connection from the env
    client, stranger, business_id, _ = _setup(api)
    url = f"/api/closing/today?business_id={business_id}"
    assert stranger.get(url).status_code == 401
    assert client.get(url).status_code == 200
    rival = other_client(api[1])
    make(rival)
    assert rival.get(url).status_code == 403


def test_settlement_requires_owner(api):
    client, stranger, _, order_id = _setup(api)
    url = f"/api/orders/{order_id}/settlement"
    assert stranger.get(url).status_code == 404
    assert client.get(url).status_code != 404 or client.get(url).json()["detail"] != T404


def test_split_get_post_require_owner(api):
    client, stranger, _, order_id = _setup(api)
    url = f"/api/orders/{order_id}/split"
    assert stranger.post(url, json={"parts": 2}).status_code == 404
    assert stranger.get(url).status_code == 404
    assert client.post(url, json={"parts": 2}).status_code == 201
    assert client.get(url).status_code == 200
    assert stranger.get(url).status_code == 404


def test_pending_orders_requires_owner(api):
    client, stranger, business_id, _ = _setup(api)
    url = f"/api/points/pending-orders?business_id={business_id}"
    assert stranger.get(url).status_code == 401
    assert client.get(url).status_code == 200
    public = client.get(f"/api/points?business_id={business_id}")
    assert other_client(api[1]).get(f"/api/points?business_id={business_id}").status_code == public.status_code == 200


def test_order_routes_uniform_404_for_missing_and_foreign(api):
    client, stranger, _, order_id = _setup(api)
    rival = other_client(api[1])
    make(rival)
    calls = [("get", "settlement"), ("get", "split"), ("post", "split")]
    for verb, tail in calls:
        bodies = set()
        for who, oid in ((client, "nope"), (stranger, order_id), (rival, order_id), (stranger, "nope")):
            kwargs = {"json": {"parts": 2}} if verb == "post" else {}
            r = getattr(who, verb)(f"/api/orders/{oid}/{tail}", **kwargs)
            assert r.status_code == 404, (verb, tail, oid, r.status_code)
            bodies.add(r.text)
        assert len(bodies) == 1 and T404 in bodies.pop()
