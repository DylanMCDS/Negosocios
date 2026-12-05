from pydantic import Field, ValidationError
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Server-side settings read from the process environment only (never from client code)."""

    pey_api_key: str = ""
    pey_webhook_secret: str = ""
    database_path: str = "data/negosocios.db"
    public_base_url: str = "http://localhost:8000"

    max_charge_cents: int = Field(15, gt=0, le=100000)
    push_enabled: bool = False
    push_hash_secret: str  # no default: fails closed
    push_per_number_hour: int = 3
    push_per_ip_hour: int = 30
    push_global_hour: int = 60
    push_global_day: int = 300
    push_new_business_day: int = 10
    push_rosa_hour: int = 10
    business_create_per_hour: int = 5
    trusted_proxy_hops: int = 1
    cookie_secure: bool = True
    demo_endpoints_enabled: bool = False
    pey_direct_payout_enabled: bool = False
    team_whatsapp: str = ""


def get_settings() -> Settings:
    try:
        return Settings()
    except ValidationError as exc:
        # Startup hooks (bootstrap, network, populate, expenses) call get_settings() only for database_path: a missing
        # PUSH_HASH_SECRET must not stop the app from booting. Consumers of the secret must reject "" (fail closed).
        if {e["loc"] for e in exc.errors()} == {("push_hash_secret",)}:
            return Settings(push_hash_secret="")
        raise
