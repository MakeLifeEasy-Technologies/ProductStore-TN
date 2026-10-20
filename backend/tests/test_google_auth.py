import pytest
from fastapi import HTTPException
from google.auth.exceptions import TransportError

from app.core import config
from app.domains.auth import google


def test_google_id_token_verification_checks_configured_audience(monkeypatch):
    monkeypatch.setattr(config.settings, "google_client_id", "public-client-id")
    monkeypatch.setattr(google, "GoogleRequest", lambda: object())
    calls = {}

    def verify(token, request, audience):
        calls.update(token=token, request=request, audience=audience)
        return {
            "sub": "google-subject",
            "email": "buyer@example.com",
            "email_verified": True,
            "name": "Buyer",
        }

    monkeypatch.setattr(google, "verify_oauth2_token", verify)

    assert google.verify_google_id_token("id-token") == {
        "sub": "google-subject",
        "email": "buyer@example.com",
        "name": "Buyer",
    }
    assert calls["token"] == "id-token"
    assert calls["audience"] == "public-client-id"


def test_google_id_token_rejects_unverified_email(monkeypatch):
    monkeypatch.setattr(config.settings, "google_client_id", "public-client-id")
    monkeypatch.setattr(google, "GoogleRequest", lambda: object())
    monkeypatch.setattr(
        google,
        "verify_oauth2_token",
        lambda *_: {
            "sub": "google-subject",
            "email": "buyer@example.com",
            "email_verified": False,
        },
    )

    with pytest.raises(HTTPException) as error:
        google.verify_google_id_token("id-token")
    assert error.value.status_code == 401


def test_google_id_token_reports_verification_service_failure(monkeypatch):
    monkeypatch.setattr(config.settings, "google_client_id", "public-client-id")
    monkeypatch.setattr(google, "GoogleRequest", lambda: object())

    def fail(*_):
        raise TransportError("temporarily offline")

    monkeypatch.setattr(google, "verify_oauth2_token", fail)

    with pytest.raises(HTTPException) as error:
        google.verify_google_id_token("id-token")
    assert error.value.status_code == 503


def test_google_signin_requires_client_id(monkeypatch):
    monkeypatch.setattr(config.settings, "google_client_id", None)

    with pytest.raises(HTTPException) as error:
        google.verify_google_id_token("id-token")
    assert error.value.status_code == 503
