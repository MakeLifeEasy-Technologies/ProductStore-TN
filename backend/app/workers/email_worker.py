import argparse
import logging
import time
from datetime import UTC, datetime, timedelta
from hashlib import sha256
from smtplib import SMTPException
from uuid import UUID

from sqlalchemy import and_, or_, select

from app.core.email import account_email_content, send_account_email
from app.core.security import account_token_value
from app.db.models import AccountToken, EmailOutbox
from app.db.session import SessionLocal

logger = logging.getLogger("product_store.email_worker")
MAX_ATTEMPTS = 10
CLAIM_SECONDS = 300


def claim_batch(batch_size: int) -> list[UUID]:
    now = datetime.now(UTC)
    reclaim_before = now
    with SessionLocal.begin() as session:
        rows = session.scalars(
            select(EmailOutbox)
            .where(
                or_(
                    and_(EmailOutbox.status == "pending", EmailOutbox.available_at <= now),
                    and_(
                        EmailOutbox.status == "processing",
                        EmailOutbox.locked_until <= reclaim_before,
                    ),
                )
            )
            .order_by(EmailOutbox.available_at, EmailOutbox.created_at)
            .limit(batch_size)
            .with_for_update(skip_locked=True)
        ).all()
        for row in rows:
            row.status = "processing"
            row.locked_until = now + timedelta(seconds=CLAIM_SECONDS)
            row.attempts += 1
        return [row.id for row in rows]


def deliver_one(outbox_id: UUID) -> bool:
    with SessionLocal() as session:
        row = session.get(EmailOutbox, outbox_id)
        if row is None:
            return False
        token = session.get(AccountToken, row.account_token_id)
        if token is None or token.consumed_at is not None or token.expires_at <= datetime.now(UTC):
            if token is not None and token.consumed_at is None:
                token.consumed_at = datetime.now(UTC)
            session.delete(row)
            session.commit()
            return False
        raw_token = account_token_value(token.id, token.purpose)
        expected_hash = sha256(raw_token.encode()).hexdigest()
        if expected_hash != token.token_hash or token.purpose != row.purpose:
            row.status = "failed"
            row.locked_until = None
            row.last_error = "token_configuration_mismatch"
            session.commit()
            logger.error("Outbox email discarded due to token configuration mismatch")
            return False
        recipient = row.recipient
        purpose = row.purpose
        attempts = row.attempts

    try:
        subject, body = account_email_content(purpose=purpose, token=raw_token)
        send_account_email(recipient=recipient, subject=subject, body=body)
    except (SMTPException, OSError, RuntimeError, ValueError) as exc:
        with SessionLocal.begin() as session:
            row = session.get(EmailOutbox, outbox_id)
            if row is not None:
                row.locked_until = None
                row.last_error = type(exc).__name__[:80]
                if attempts >= MAX_ATTEMPTS:
                    row.status = "failed"
                else:
                    row.status = "pending"
                    backoff = min(30 * (2 ** (attempts - 1)), 3600)
                    row.available_at = datetime.now(UTC) + timedelta(seconds=backoff)
        logger.warning("Email delivery attempt failed error_type=%s", type(exc).__name__)
        return False

    with SessionLocal.begin() as session:
        row = session.get(EmailOutbox, outbox_id)
        if row is not None:
            session.delete(row)
    return True


def run_once(batch_size: int = 25) -> tuple[int, int]:
    sent = failed = 0
    for outbox_id in claim_batch(batch_size):
        if deliver_one(outbox_id):
            sent += 1
        else:
            failed += 1
    return sent, failed


def main() -> None:
    parser = argparse.ArgumentParser(description="Deliver queued Product Store account emails.")
    parser.add_argument("--once", action="store_true", help="Process one batch and exit")
    parser.add_argument("--batch-size", type=int, default=25)
    args = parser.parse_args()
    if args.batch_size < 1 or args.batch_size > 250:
        raise SystemExit("--batch-size must be between 1 and 250")

    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
    while True:
        sent, failed = run_once(args.batch_size)
        if sent or failed:
            logger.info("Email worker batch sent=%s deferred_or_failed=%s", sent, failed)
        if args.once:
            break
        time.sleep(2 if sent or failed else 5)


if __name__ == "__main__":
    main()
