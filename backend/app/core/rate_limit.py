import hashlib
import hmac
import time
from datetime import UTC, datetime

from fastapi import HTTPException, Request
from sqlalchemy import case
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from app.core.config import settings
from app.db.models import RateLimitBucket


def enforce_ip_rate_limit(
    db: Session, request: Request, *, action: str, limit: int, window_seconds: int
) -> None:
    """Apply a shared PostgreSQL fixed-window limit to a public auth operation."""
    client_ip = request.client.host if request.client else "unknown"
    identity = f"{action}:{client_ip}".encode()
    key_hash = hmac.new(
        settings.session_secret.encode("utf-8"), identity, hashlib.sha256
    ).hexdigest()
    now = int(time.time())
    window_epoch = now - now % window_seconds
    window_start = datetime.fromtimestamp(window_epoch, UTC)
    statement = insert(RateLimitBucket).values(
        key_hash=key_hash, window_start=window_start, hit_count=1
    )
    statement = statement.on_conflict_do_update(
        index_elements=[RateLimitBucket.key_hash],
        set_={
            "window_start": statement.excluded.window_start,
            "hit_count": case(
                (
                    RateLimitBucket.window_start == statement.excluded.window_start,
                    RateLimitBucket.hit_count + 1,
                ),
                else_=1,
            ),
        },
    ).returning(RateLimitBucket.hit_count)
    hits = db.scalar(statement)
    db.commit()
    if hits is not None and hits > limit:
        retry_after = window_seconds - (now - window_epoch)
        raise HTTPException(
            status_code=429,
            detail="Too many requests. Try again shortly.",
            headers={"Retry-After": str(retry_after)},
        )
