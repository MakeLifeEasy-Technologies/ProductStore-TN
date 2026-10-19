import logging
import smtplib
from email.message import EmailMessage

from app.core.config import settings

logger = logging.getLogger(__name__)


def account_email_content(*, purpose: str, token: str) -> tuple[str, str]:
    parameter = "reset_token" if purpose == "password_reset" else "verify_token"
    link = f"{settings.public_app_url.rstrip('/')}#{parameter}={token}"
    if purpose == "password_reset":
        return (
            "Reset your Product Store password",
            f"Reset your password within 30 minutes:\n\n{link}\n",
        )
    if purpose == "email_verification":
        return "Verify your Product Store email", f"Verify your email within 24 hours:\n\n{link}\n"
    raise ValueError("Unsupported account email purpose")


def send_account_email(*, recipient: str, subject: str, body: str) -> None:
    if settings.email_backend.lower() == "console":
        logger.info("Local email preview recipient=%s subject=%s\n%s", recipient, subject, body)
        return
    if (
        settings.email_backend.lower() != "smtp"
        or not settings.smtp_host
        or not settings.smtp_from_email
    ):
        raise RuntimeError("Account email delivery is not configured")

    message = EmailMessage()
    message["From"] = settings.smtp_from_email
    message["To"] = recipient
    message["Subject"] = subject
    message.set_content(body)
    with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=10) as client:
        client.starttls()
        if settings.smtp_username:
            client.login(settings.smtp_username, settings.smtp_password or "")
        client.send_message(message)
