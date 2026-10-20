from datetime import UTC, datetime
from getpass import getpass

from pydantic import EmailStr, TypeAdapter, ValidationError
from sqlalchemy import select

from app.core.security import hash_password
from app.db.models import User
from app.db.session import SessionLocal


def main() -> None:
    print(
        "Create an administrator account. This command does not expose admin signup over the API."
    )
    email = input("Email: ").strip()
    try:
        normalized_email = str(TypeAdapter(EmailStr).validate_python(email)).casefold()
    except ValidationError as exc:
        raise SystemExit("Enter a valid email address.") from exc
    display_name = input("Name: ").strip()
    if len(display_name) < 2 or len(display_name) > 120:
        raise SystemExit("Name must be between 2 and 120 characters.")
    password = getpass("Password (12+ characters): ")
    confirmation = getpass("Confirm password: ")
    if len(password) < 12 or len(password) > 128:
        raise SystemExit("Password must be between 12 and 128 characters.")
    if password != confirmation:
        raise SystemExit("Passwords do not match.")

    with SessionLocal.begin() as session:
        if session.scalar(select(User.id).where(User.email == normalized_email)):
            raise SystemExit("An account with that email already exists. No changes were made.")
        session.add(
            User(
                email=normalized_email,
                display_name=display_name,
                password_hash=hash_password(password),
                account_type="admin",
                status="active",
                email_verified_at=datetime.now(UTC),
            )
        )
    print("Administrator account created.")


if __name__ == "__main__":
    main()
