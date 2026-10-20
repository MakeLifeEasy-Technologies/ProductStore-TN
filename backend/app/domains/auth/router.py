from fastapi import APIRouter, Depends, Request, Response, status
from sqlalchemy.orm import Session

from app.api.dependencies import AuthContext, get_auth_context, require_csrf
from app.core.config import settings
from app.core.rate_limit import enforce_ip_rate_limit
from app.db.session import get_db
from app.domains.auth.schemas import (
    AccountActionResponse,
    AccountTokenRequest,
    AuthResponse,
    EmailVerificationResponse,
    GoogleLoginRequest,
    LoginRequest,
    PasswordResetConfirm,
    PasswordResetRequest,
    SignupRequest,
)
from app.domains.auth.service import (
    confirm_password_reset,
    current_user_response,
    google_login,
    issue_email_verification,
    login,
    request_password_reset,
    revoke_session,
    signup,
    verify_email,
)

router = APIRouter(prefix="/auth", tags=["auth"])


def set_session_cookie(response: Response, raw_secret: str) -> None:
    response.set_cookie(
        key=settings.session_cookie_name,
        value=raw_secret,
        max_age=settings.session_ttl_hours * 60 * 60,
        httponly=True,
        secure=settings.cookie_secure,
        samesite=settings.session_cookie_samesite.lower(),
        domain=settings.session_cookie_domain,
        path="/",
    )


def clear_session_cookie(response: Response) -> None:
    response.delete_cookie(
        key=settings.session_cookie_name,
        domain=settings.session_cookie_domain,
        path="/",
        secure=settings.cookie_secure,
        httponly=True,
        samesite=settings.session_cookie_samesite.lower(),
    )


@router.post("/signup", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
def signup_endpoint(
    payload: SignupRequest,
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
) -> AuthResponse:
    enforce_ip_rate_limit(db, request, action="signup", limit=5, window_seconds=60)
    _, raw_secret, result = signup(db, payload)
    set_session_cookie(response, raw_secret)
    return result


@router.post("/login", response_model=AuthResponse)
def login_endpoint(
    payload: LoginRequest,
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
) -> AuthResponse:
    enforce_ip_rate_limit(db, request, action="login", limit=10, window_seconds=60)
    _, raw_secret, result = login(db, str(payload.email), payload.password)
    set_session_cookie(response, raw_secret)
    return result


@router.post("/google", response_model=AuthResponse)
def google_login_endpoint(
    payload: GoogleLoginRequest,
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
) -> AuthResponse:
    enforce_ip_rate_limit(db, request, action="google-login", limit=10, window_seconds=60)
    _, raw_secret, result = google_login(db, payload)
    set_session_cookie(response, raw_secret)
    return result


@router.post("/password-reset/request", response_model=AccountActionResponse, status_code=202)
def password_reset_request(
    payload: PasswordResetRequest,
    request: Request,
    db: Session = Depends(get_db),
) -> AccountActionResponse:
    enforce_ip_rate_limit(db, request, action="password-reset", limit=3, window_seconds=600)
    request_password_reset(db, str(payload.email))
    return AccountActionResponse(
        message="If an active account matches that address, password reset instructions will be sent."
    )


@router.post("/password-reset/confirm", response_model=AccountActionResponse)
def password_reset_confirm(
    payload: PasswordResetConfirm,
    request: Request,
    db: Session = Depends(get_db),
) -> AccountActionResponse:
    enforce_ip_rate_limit(
        db, request, action="password-reset-confirm", limit=10, window_seconds=600
    )
    confirm_password_reset(db, payload.token, payload.new_password)
    return AccountActionResponse(
        message="Your password has been reset. Sign in with the new password."
    )


@router.post("/verify-email", response_model=EmailVerificationResponse)
def verify_email_endpoint(
    payload: AccountTokenRequest,
    request: Request,
    db: Session = Depends(get_db),
) -> EmailVerificationResponse:
    enforce_ip_rate_limit(db, request, action="verify-email", limit=10, window_seconds=600)
    return verify_email(db, payload.token)


@router.post("/verify-email/resend", response_model=AccountActionResponse)
def resend_verification(
    request: Request,
    auth: AuthContext = Depends(require_csrf),
    db: Session = Depends(get_db),
) -> AccountActionResponse:
    enforce_ip_rate_limit(db, request, action="verify-email-resend", limit=3, window_seconds=600)
    issue_email_verification(db, auth.user)
    return AccountActionResponse(
        message="If your email needs verification, a new link will be sent."
    )


@router.get("/me", response_model=AuthResponse)
def me(
    auth: AuthContext = Depends(get_auth_context), db: Session = Depends(get_db)
) -> AuthResponse:
    return current_user_response(db, auth.user, auth.raw_secret)


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(
    response: Response,
    auth: AuthContext = Depends(require_csrf),
    db: Session = Depends(get_db),
) -> Response:
    revoke_session(db, auth.session)
    clear_session_cookie(response)
    response.status_code = status.HTTP_204_NO_CONTENT
    return response
