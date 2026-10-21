import re
import secrets
from datetime import UTC, datetime, timedelta
from hashlib import sha256
from uuid import UUID, uuid4

from fastapi import HTTPException
from sqlalchemy import func, select, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core import security
from app.db.models import (
    AccountToken,
    AuthSession,
    District,
    EmailOutbox,
    Seller,
    SellerMember,
    User,
)
from app.domains.auth.google import verify_google_id_token
from app.domains.auth.schemas import (
    AuthResponse,
    EmailVerificationResponse,
    GoogleLoginRequest,
    SellerMembershipOut,
    SignupRequest,
    UserOut,
)

MAX_FAILED_LOGINS = 8
LOCKOUT_MINUTES = 15


def normalize_email(value: str) -> str:
    return value.strip().casefold()


def _slug_base(value: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", value.casefold()).strip("-")
    return slug[:100] or "local-maker"


def _district_for_location(db: Session, location: str | None) -> District | None:
    if not location:
        return None
    return db.scalar(
        select(District).where(
            District.is_active.is_(True),
            (func.lower(District.name_en) == location.strip().casefold())
            | (func.lower(District.code) == location.strip().casefold()),
        )
    )


def _user_output(db: Session, user: User) -> UserOut:
    memberships = db.execute(
        select(SellerMember, Seller)
        .join(Seller, Seller.id == SellerMember.seller_id)
        .where(SellerMember.user_id == user.id, SellerMember.status == "active")
        .order_by(Seller.created_at)
    ).all()
    shopping_district = (
        db.get(District, user.shopping_district_id) if user.shopping_district_id else None
    )
    return UserOut(
        id=user.id,
        display_name=user.display_name,
        email=user.email,
        bio=user.bio,
        shopping_district_id=user.shopping_district_id,
        shopping_district_name=shopping_district.name_en if shopping_district else None,
        account_type=user.account_type,
        status=user.status,
        email_verified=user.email_verified_at is not None,
        created_at=user.created_at,
        seller_memberships=[
            SellerMembershipOut(
                seller_id=seller.id,
                seller_name=seller.display_name,
                seller_slug=seller.slug,
                seller_status=seller.status,
                role=membership.role,
                location=(
                    district.name_en
                    if (district := db.get(District, seller.home_district_id))
                    else None
                ),
                bio=seller.bio,
            )
            for membership, seller in memberships
        ],
    )


def _auth_response(db: Session, user: User, raw_secret: str) -> AuthResponse:
    return AuthResponse(
        user=_user_output(db, user),
        csrf_token=security.csrf_token_for_session(raw_secret),
    )


def signup(db: Session, payload: SignupRequest) -> tuple[User, str, AuthResponse]:
    email = normalize_email(str(payload.email))
    if db.scalar(select(User.id).where(User.email == email)):
        raise HTTPException(status_code=409, detail="An account with this email already exists.")
    password_hash = security.hash_password(payload.password)
    district = _district_for_location(db, payload.location)
    user = User(
        email=email,
        display_name=payload.display_name,
        password_hash=password_hash,
        account_type=payload.account_type,
        status="active",
        shopping_district_id=district.id if district else None,
    )
    db.add(user)
    db.flush()

    if payload.account_type == "seller":
        store_name = payload.store_name or payload.display_name
        seller = Seller(
            slug=f"{_slug_base(store_name)}-{secrets.token_hex(3)}",
            display_name=store_name,
            home_district_id=district.id if district else None,
            status="pending",
        )
        db.add(seller)
        db.flush()
        db.add(SellerMember(user_id=user.id, seller_id=seller.id, role="owner"))

    raw_secret, auth_session = _new_session(user.id)
    db.add(auth_session)
    token_id, _ = _issue_account_token(db, user, "email_verification", timedelta(hours=24))
    _add_account_email(db, user, "email_verification", token_id)
    db.commit()
    db.refresh(user)
    return user, raw_secret, _auth_response(db, user, raw_secret)


def google_login(db: Session, payload: GoogleLoginRequest) -> tuple[User, str, AuthResponse]:
    claims = verify_google_id_token(payload.credential)
    subject = claims["sub"]
    email = normalize_email(claims["email"])
    display_name = claims.get("name") or email.partition("@")[0]

    user = db.scalar(select(User).where(User.google_subject == subject).with_for_update())
    if user is not None:
        if user.status != "active":
            raise HTTPException(status_code=403, detail="This account is not active.")
        return _start_session(db, user)

    existing_user = db.scalar(select(User).where(User.email == email).with_for_update())
    if existing_user is not None:
        if existing_user.status != "active":
            raise HTTPException(status_code=403, detail="This account is not active.")
        if existing_user.email_verified_at is None:
            raise HTTPException(
                status_code=409,
                detail="Sign in with your password and verify your email before using Google.",
            )
        if existing_user.google_subject is not None:
            raise HTTPException(status_code=409, detail="A different Google account is linked.")
        try:
            existing_user.google_subject = subject
            db.flush()
            return _start_session(db, existing_user)
        except IntegrityError:
            db.rollback()
            linked_user = db.scalar(select(User).where(User.google_subject == subject))
            if linked_user is not None and linked_user.status == "active":
                return _start_session(db, linked_user)
            raise HTTPException(status_code=409, detail="This Google account is already linked.") from None

    try:
        district = _district_for_location(db, payload.location)
        user = User(
            email=email,
            display_name=display_name[:120],
            password_hash=security.hash_password(secrets.token_urlsafe(48)),
            google_subject=subject,
            account_type=payload.account_type,
            status="active",
            email_verified_at=datetime.now(UTC),
            shopping_district_id=district.id if district else None,
        )
        db.add(user)
        db.flush()

        if payload.account_type == "seller":
            store_name = payload.store_name or display_name
            seller = Seller(
                slug=f"{_slug_base(store_name)}-{secrets.token_hex(3)}",
                display_name=store_name,
                home_district_id=district.id if district else None,
                status="pending",
            )
            db.add(seller)
            db.flush()
            db.add(SellerMember(user_id=user.id, seller_id=seller.id, role="owner"))

        return _start_session(db, user)
    except IntegrityError:
        db.rollback()
        linked_user = db.scalar(select(User).where(User.google_subject == subject))
        if linked_user is not None and linked_user.status == "active":
            return _start_session(db, linked_user)
        if db.scalar(select(User.id).where(User.email == email)):
            raise HTTPException(
                status_code=409,
                detail="An account with this email exists. Sign in and link Google from your profile.",
            ) from None
        raise


def login(db: Session, email_value: str, password: str) -> tuple[User, str, AuthResponse]:
    email = normalize_email(email_value)
    user = db.scalar(select(User).where(User.email == email).with_for_update())
    now = datetime.now(UTC)
    if user is None:
        db.rollback()
        security.verify_unknown_user_password(password)
        raise HTTPException(status_code=401, detail="Email or password is incorrect.")
    if user.locked_until and user.locked_until > now:
        db.rollback()
        raise HTTPException(status_code=429, detail="Too many failed attempts. Try again later.")
    if not security.verify_password(user.password_hash, password):
        user.failed_login_count += 1
        if user.failed_login_count >= MAX_FAILED_LOGINS:
            user.locked_until = now + timedelta(minutes=LOCKOUT_MINUTES)
            user.failed_login_count = 0
        db.commit()
        raise HTTPException(status_code=401, detail="Email or password is incorrect.")
    if user.status != "active":
        db.rollback()
        raise HTTPException(status_code=403, detail="This account is not active.")
    if security.needs_rehash(user.password_hash):
        user.password_hash = security.hash_password(password)
    user.failed_login_count = 0
    user.locked_until = None
    raw_secret, auth_session = _new_session(user.id)
    db.add(auth_session)
    db.commit()
    db.refresh(user)
    return user, raw_secret, _auth_response(db, user, raw_secret)


def _start_session(db: Session, user: User) -> tuple[User, str, AuthResponse]:
    raw_secret, auth_session = _new_session(user.id)
    db.add(auth_session)
    db.commit()
    db.refresh(user)
    return user, raw_secret, _auth_response(db, user, raw_secret)


def _new_session(user_id: UUID) -> tuple[str, AuthSession]:
    raw_secret = security.new_session_secret()
    session = AuthSession(
        user_id=user_id,
        token_hash=security.digest_session_secret(raw_secret),
        expires_at=security.session_expiry(),
    )
    return raw_secret, session


def current_user_response(db: Session, user: User, raw_secret: str) -> AuthResponse:
    return _auth_response(db, user, raw_secret)


def revoke_session(db: Session, session: AuthSession) -> None:
    session.revoked_at = datetime.now(UTC)
    db.commit()


def _issue_account_token(db: Session, user: User, purpose: str, ttl: timedelta) -> tuple[UUID, str]:
    now = datetime.now(UTC)
    db.execute(
        update(AccountToken)
        .where(
            AccountToken.user_id == user.id,
            AccountToken.purpose == purpose,
            AccountToken.consumed_at.is_(None),
        )
        .values(consumed_at=now)
    )
    token_id = uuid4()
    raw_token = security.account_token_value(token_id, purpose)
    db.add(
        AccountToken(
            id=token_id,
            user_id=user.id,
            purpose=purpose,
            token_hash=sha256(raw_token.encode()).hexdigest(),
            expires_at=now + ttl,
        )
    )
    return token_id, raw_token


def _add_account_email(db: Session, user: User, purpose: str, token_id: UUID) -> None:
    db.add(
        EmailOutbox(
            account_token_id=token_id,
            recipient=user.email,
            purpose=purpose,
            available_at=datetime.now(UTC),
        )
    )


def issue_email_verification(db: Session, user: User) -> None:
    if user.email_verified_at is not None:
        return
    token_id, _ = _issue_account_token(db, user, "email_verification", timedelta(hours=24))
    _add_account_email(db, user, "email_verification", token_id)
    db.commit()


def request_password_reset(db: Session, email_value: str) -> None:
    user = db.scalar(select(User).where(User.email == normalize_email(email_value)))
    security.verify_unknown_user_password(secrets.token_urlsafe())
    if user is None or user.status != "active":
        return
    token_id, _ = _issue_account_token(db, user, "password_reset", timedelta(minutes=30))
    _add_account_email(db, user, "password_reset", token_id)
    db.commit()


def _consume_account_token(db: Session, raw_token: str, purpose: str) -> AccountToken:
    token_hash = sha256(raw_token.encode()).hexdigest()
    token = db.scalar(
        select(AccountToken)
        .where(
            AccountToken.token_hash == token_hash,
            AccountToken.purpose == purpose,
            AccountToken.consumed_at.is_(None),
            AccountToken.expires_at > datetime.now(UTC),
        )
        .with_for_update()
    )
    if token is None:
        raise HTTPException(status_code=400, detail="This link is invalid or has expired.")
    token.consumed_at = datetime.now(UTC)
    return token


def confirm_password_reset(db: Session, raw_token: str, new_password: str) -> None:
    token = _consume_account_token(db, raw_token, "password_reset")
    user = db.get(User, token.user_id)
    if user is None or user.status != "active":
        db.rollback()
        raise HTTPException(status_code=400, detail="This link is invalid or has expired.")
    user.password_hash = security.hash_password(new_password)
    user.failed_login_count = 0
    user.locked_until = None
    db.execute(
        update(AuthSession)
        .where(AuthSession.user_id == user.id, AuthSession.revoked_at.is_(None))
        .values(revoked_at=datetime.now(UTC))
    )
    db.commit()


def verify_email(db: Session, raw_token: str) -> EmailVerificationResponse:
    token = _consume_account_token(db, raw_token, "email_verification")
    user = db.get(User, token.user_id)
    if user is None or user.status != "active":
        db.rollback()
        raise HTTPException(status_code=400, detail="This link is invalid or has expired.")
    user.email_verified_at = datetime.now(UTC)
    db.commit()
    return EmailVerificationResponse(email_verified=True)
