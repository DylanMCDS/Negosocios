import importlib
import pkgutil
from pathlib import Path

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

from app import routers
from app.config import get_settings

WEB_DIST = Path(__file__).resolve().parent.parent / "web" / "dist"


def create_app(web_dist: Path | None = WEB_DIST) -> FastAPI:
    get_settings()  # fail closed at startup: an invalid MAX_CHARGE_CENTS (or any bad setting) stops the app
    application = FastAPI(title="Negosocios")

    @application.get("/api/health")
    def health() -> dict[str, str]:
        return {"status": "ok"}

    @application.get("/api/health/limits")
    def health_limits() -> dict[str, int | bool]:
        settings = get_settings()
        return {"max_charge_cents": settings.max_charge_cents, "push_enabled": settings.push_enabled}

    # `routers` (not `app.routers`): callers may shadow the package name `app`.
    for module in pkgutil.iter_modules(routers.__path__):
        router = getattr(importlib.import_module(f"{routers.__name__}.{module.name}"), "router", None)
        if router is not None:
            application.include_router(router)

    # The frontend build is mounted last: /api/* always wins over static files.
    if web_dist is not None and web_dist.is_dir():
        application.mount("/", StaticFiles(directory=web_dist, html=True), name="web")
    return application


app = create_app()
