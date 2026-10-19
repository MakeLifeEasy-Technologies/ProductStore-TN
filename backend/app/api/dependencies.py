from dataclasses import dataclass
from datetime import UTC, datetime

from fastapi import Depends, HTTPException, Request
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.security import csrf_token_matches, digest_session_secret
from app.db.models import AuthSession, User
from app.db.session import get_db


@dataclass(frozen=True)
class AuthContext:
    user: User
    session: AuthSession
    raw_secret: str


def get_auth_context(request: Request, db: Session = Depends(get_db)) -> AuthContext:
    from app.core.config import settings

    raw_secret = request.cookies.get(settings.session_cookie_name)
    if not raw_secret:
        raise HTTPException(status_code=401, detail="Sign in is required.")
    session = db.scalar(
        select(AuthSession).where(
            AuthSession.token_hash == digest_session_secret(raw_secret),
            AuthSession.revoked_at.is_(None),
            AuthSession.expires_at > datetime.now(UTC),
        )
    )
    if session is None:
        raise HTTPException(status_code=401, detail="Sign in is required.")
    user = db.get(User, session.user_id)
    if user is None or user.status != "active":
        raise HTTPException(status_code=401, detail="This account cannot sign in.")
    return AuthContext(user=user, session=session, raw_secret=raw_secret)


def require_csrf(request: Request, auth: AuthContext = Depends(get_auth_context)) -> AuthContext:
    if not csrf_token_matches(auth.raw_secret, request.headers.get("X-CSRF-Token")):
        raise HTTPException(status_code=403, detail="CSRF token is missing or invalid.")
    return auth
