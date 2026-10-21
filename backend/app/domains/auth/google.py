from fastapi import HTTPException
from google.auth.exceptions import GoogleAuthError, TransportError
from google.auth.transport.requests import Request as GoogleRequest
from google.oauth2.id_token import verify_oauth2_token

from app.core.config import settings


def verify_google_id_token(credential: str) -> dict[str, str]:
    if not settings.google_client_id:
        raise HTTPException(status_code=503, detail="Google sign-in is not configured.")
    try:
        claims = verify_oauth2_token(credential, GoogleRequest(), settings.google_client_id)
    except TransportError as exc:
        raise HTTPException(
            status_code=503, detail="Google sign-in verification is temporarily unavailable."
        ) from exc
    except (GoogleAuthError, ValueError) as exc:
        raise HTTPException(status_code=401, detail="Google sign-in credential is invalid.") from exc

    subject = claims.get("sub")
    email = claims.get("email")
    email_verified = claims.get("email_verified")
    if (
        not isinstance(subject, str)
        or not subject
        or not isinstance(email, str)
        or not email
        or email_verified is not True
    ):
        raise HTTPException(status_code=401, detail="Google account email is not verified.")

    name = claims.get("name")
    return {"sub": subject, "email": email, "name": name if isinstance(name, str) else ""}
