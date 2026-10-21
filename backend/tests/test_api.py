from sqlalchemy import select

from app.core.security import account_token_value
from app.db.models import AccountToken, EmailOutbox, User


def queued_token(client, email: str, purpose: str) -> str:
    with client.app.state.testing_sessions() as db:
        token = db.scalar(
            select(AccountToken)
            .join(User, User.id == AccountToken.user_id)
            .where(User.email == email, AccountToken.purpose == purpose)
            .order_by(AccountToken.created_at.desc())
        )
        assert token is not None
        outbox = db.scalar(select(EmailOutbox).where(EmailOutbox.account_token_id == token.id))
        assert outbox is not None
        assert not hasattr(outbox, "body")
        return account_token_value(token.id, purpose)


def test_reference_data_and_public_catalog(client):
    districts = client.get("/api/v1/districts")
    categories = client.get("/api/v1/categories")
    products = client.get("/api/v1/products?limit=10")

    assert districts.status_code == 200
    assert len(districts.json()) == 38
    assert categories.status_code == 200
    assert {item["code"] for item in categories.json()} >= {"food", "textiles", "home"}
    assert products.status_code == 200
    assert products.json()["items"]


def test_signup_uses_hashed_server_side_session_and_csrf_logout(client):
    response = client.post(
        "/api/v1/auth/signup",
        json={
            "name": "Local Buyer",
            "email": "buyer-test@example.com",
            "password": "correct-horse-battery-staple",
            "role": "buyer",
            "location": "Chennai",
        },
    )

    assert response.status_code == 201, response.text
    body = response.json()
    assert body["user"]["account_type"] == "buyer"
    assert body["user"]["shopping_district_name"] == "Chennai"
    assert body["user"]["email_verified"] is False
    assert body["csrf_token"]
    raw_cookie = client.cookies.get("mle_session")
    assert raw_cookie
    session = client.get("/api/v1/auth/me")
    assert session.status_code == 200
    assert session.json()["user"]["email"] == "buyer-test@example.com"

    assert client.post("/api/v1/auth/logout").status_code == 403
    logout = client.post("/api/v1/auth/logout", headers={"X-CSRF-Token": body["csrf_token"]})
    assert logout.status_code == 204
    assert client.get("/api/v1/auth/me").status_code == 401


def test_google_signin_verifies_account_and_reuses_linked_user(client, monkeypatch):
    from app.domains.auth import service

    monkeypatch.setattr(
        service,
        "verify_google_id_token",
        lambda _: {
            "sub": "google-subject-123",
            "email": "Google-Buyer@example.com",
            "name": "Google Buyer",
        },
    )
    payload = {"credential": "verified-google-credential", "account_type": "buyer"}

    response = client.post("/api/v1/auth/google", json=payload)
    assert response.status_code == 200, response.text
    assert response.json()["user"]["email"] == "google-buyer@example.com"
    assert response.json()["user"]["email_verified"] is True
    assert client.get("/api/v1/auth/me").status_code == 200

    again = client.post("/api/v1/auth/google", json=payload)
    assert again.status_code == 200, again.text
    with client.app.state.testing_sessions() as db:
        users = db.scalars(select(User).where(User.google_subject == "google-subject-123")).all()
        assert len(users) == 1


def test_google_signin_links_only_verified_existing_password_account(client, monkeypatch):
    from app.domains.auth import service

    signup = client.post(
        "/api/v1/auth/signup",
        json={
            "name": "Existing Buyer",
            "email": "existing-google@example.com",
            "password": "correct-horse-battery-staple",
            "role": "buyer",
        },
    )
    assert signup.status_code == 201
    monkeypatch.setattr(
        service,
        "verify_google_id_token",
        lambda _: {
            "sub": "google-subject-existing",
            "email": "existing-google@example.com",
            "name": "Existing Buyer",
        },
    )
    credential = "verified-google-credential"

    conflict = client.post("/api/v1/auth/google", json={"credential": credential})
    assert conflict.status_code == 409

    token = queued_token(client, "existing-google@example.com", "email_verification")
    verification = client.post("/api/v1/auth/verify-email", json={"token": token})
    assert verification.status_code == 200
    signin = client.post("/api/v1/auth/google", json={"credential": credential})
    assert signin.status_code == 200, signin.text


def test_public_signup_cannot_create_admin(client):
    response = client.post(
        "/api/v1/auth/signup",
        json={
            "name": "Not Admin",
            "email": "not-admin@example.com",
            "password": "correct-horse-battery-staple",
            "role": "admin",
        },
    )
    assert response.status_code == 422


def test_pending_seller_cannot_publish_products(client):
    signup = client.post(
        "/api/v1/auth/signup",
        json={
            "name": "Local Maker",
            "storeName": "Local Maker Shop",
            "email": "maker-test@example.com",
            "password": "correct-horse-battery-staple",
            "role": "seller",
            "location": "Madurai",
        },
    )
    assert signup.status_code == 201, signup.text
    csrf = signup.json()["csrf_token"]
    membership = signup.json()["user"]["seller_memberships"][0]
    assert membership["seller_status"] == "pending"

    response = client.post(
        "/api/v1/seller/products",
        headers={"X-CSRF-Token": csrf},
        json={
            "name": "Coffee",
            "category_code": "food",
            "price_paise": 32000,
            "media_url": "https://example.test/coffee.jpg",
        },
    )
    assert response.status_code == 403


def test_invalid_login_does_not_create_session(client):
    response = client.post(
        "/api/v1/auth/login",
        json={"email": "missing@example.com", "password": "incorrect-password"},
    )
    assert response.status_code == 401, response.text
    assert client.cookies.get("mle_session") is None


def test_signup_is_rate_limited_and_returns_retry_after(client):
    for index in range(5):
        client.post(
            "/api/v1/auth/signup",
            json={
                "name": f"Rate Limit Buyer {index}",
                "email": f"rate-limit-{index}@example.com",
                "password": "correct-horse-battery-staple",
                "role": "buyer",
            },
        )

    limited = client.post(
        "/api/v1/auth/signup",
        json={
            "name": "Rate Limit Buyer Last",
            "email": "rate-limit-last@example.com",
            "password": "correct-horse-battery-staple",
            "role": "buyer",
        },
    )
    assert limited.status_code == 429
    assert limited.headers.get("retry-after")
    assert limited.json()["error"]["code"] == "RATE_LIMITED"


def test_email_verification_token_is_single_use_and_outboxed(client):
    signup = client.post(
        "/api/v1/auth/signup",
        json={
            "name": "Verify Buyer",
            "email": "verify-buyer@example.com",
            "password": "correct-horse-battery-staple",
            "role": "buyer",
        },
    )
    assert signup.status_code == 201
    token = queued_token(client, "verify-buyer@example.com", "email_verification")

    verified = client.post("/api/v1/auth/verify-email", json={"token": token})
    assert verified.status_code == 200
    assert verified.json()["email_verified"] is True
    assert client.get("/api/v1/auth/me").json()["user"]["email_verified"] is True
    assert client.post("/api/v1/auth/verify-email", json={"token": token}).status_code == 400


def test_password_reset_is_generic_single_use_and_revokes_sessions(client):
    signup = client.post(
        "/api/v1/auth/signup",
        json={
            "name": "Reset Buyer",
            "email": "reset-buyer@example.com",
            "password": "correct-horse-battery-staple",
            "role": "buyer",
        },
    )
    assert signup.status_code == 201

    unknown = client.post(
        "/api/v1/auth/password-reset/request", json={"email": "unknown@example.com"}
    )
    known = client.post(
        "/api/v1/auth/password-reset/request", json={"email": "reset-buyer@example.com"}
    )
    assert unknown.status_code == known.status_code == 202
    assert unknown.json() == known.json()
    token = queued_token(client, "reset-buyer@example.com", "password_reset")

    changed = client.post(
        "/api/v1/auth/password-reset/confirm",
        json={"token": token, "new_password": "a-different-long-password"},
    )
    assert changed.status_code == 200
    assert (
        client.post(
            "/api/v1/auth/password-reset/confirm",
            json={"token": token, "new_password": "another-different-password"},
        ).status_code
        == 400
    )
    assert client.get("/api/v1/auth/me").status_code == 401
    assert (
        client.post(
            "/api/v1/auth/login",
            json={"email": "reset-buyer@example.com", "password": "a-different-long-password"},
        ).status_code
        == 200
    )
