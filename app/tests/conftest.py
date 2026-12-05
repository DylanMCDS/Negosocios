import pytest


@pytest.fixture(autouse=True)
def _settings_env(monkeypatch):
    for key, value in {
        "MAX_CHARGE_CENTS": "100000",
        "PUSH_ENABLED": "true",
        "PUSH_HASH_SECRET": "test-secret",
        "COOKIE_SECURE": "false",
        "DEMO_ENDPOINTS_ENABLED": "true",
        "PEY_DIRECT_PAYOUT_ENABLED": "true",
    }.items():
        monkeypatch.setenv(key, value)
