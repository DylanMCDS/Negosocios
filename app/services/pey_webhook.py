import base64
import binascii

from standardwebhooks import Webhook
from standardwebhooks.webhooks import WebhookVerificationError as InvalidSignature


def validate_webhook_secret(secret: str) -> None:
    """Reject malformed or insufficient signing material without exposing its value."""
    try:
        decoded = base64.b64decode(secret.removeprefix("whsec_"), validate=True)
    except (ValueError, binascii.Error):
        raise ValueError("invalid webhook secret") from None
    if len(decoded) < 16:
        raise ValueError("invalid webhook secret")


def verify_webhook(raw_body: bytes, headers: dict[str, str], secret: str):
    """Verify original bytes and timestamp; callers persist webhook-id for deduplication."""
    validate_webhook_secret(secret)
    return Webhook(secret).verify(raw_body, {key.lower(): value for key, value in headers.items()})
