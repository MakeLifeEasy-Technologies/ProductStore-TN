import base64
import hashlib
import hmac
import secrets
from datetime import UTC, datetime, timedelta
from uuid import UUID

from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerifyMismatchError

from app.core.config import settings

_hasher = PasswordHasher()
_dummy_hash = _hasher.hash("not-a-real-user-password")


def hash_password(password: str) -> str:
    return _hasher.hash(password)


def verify_password(password_hash: str, password: str) -> bool:
    try:
        return _hasher.verify(password_hash, password)
    except (VerifyMismatchError, InvalidHashError):
        return False


def verify_unknown_user_password(password: str) -> None:
    verify_password(_dummy_hash, password)


def needs_rehash(password_hash: str) -> bool:
    try:
        return _hasher.check_needs_rehash(password_hash)
    except InvalidHashError:
        return True


def new_session_secret() -> str:
    return secrets.token_urlsafe(32)


def digest_session_secret(secret: str) -> str:
    return hashlib.sha256(secret.encode("utf-8")).hexdigest()


def account_token_value(token_id: UUID, purpose: str) -> str:
    message = f"{purpose}:{token_id}".encode()
    signature = hmac.new(
        settings.account_token_secret.encode(), message, hashlib.sha256
    ).hexdigest()
    return f"{token_id.hex}.{signature}"


def csrf_token_for_session(secret: str) -> str:
    digest = hmac.new(
        settings.session_secret.encode("utf-8"), secret.encode("utf-8"), hashlib.sha256
    ).digest()
    return base64.urlsafe_b64encode(digest).decode("ascii").rstrip("=")


def csrf_token_matches(secret: str, submitted: str | None) -> bool:
    if not submitted:
        return False
    return hmac.compare_digest(csrf_token_for_session(secret), submitted)


def session_expiry() -> datetime:
    return datetime.now(UTC) + timedelta(hours=settings.session_ttl_hours)
