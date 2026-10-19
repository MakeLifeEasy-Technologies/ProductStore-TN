from datetime import UTC, datetime, timedelta

from sqlalchemy import delete, or_

from app.db.models import AccountToken, AuthSession, EmailOutbox, RateLimitBucket
from app.db.session import SessionLocal

RETENTION_DAYS = 30


def main() -> None:
    cutoff = datetime.now(UTC) - timedelta(days=RETENTION_DAYS)
    with SessionLocal.begin() as session:
        result = session.execute(
            delete(AuthSession).where(
                or_(AuthSession.expires_at < cutoff, AuthSession.revoked_at < cutoff)
            )
        )
        rate_limit_result = session.execute(
            delete(RateLimitBucket).where(
                RateLimitBucket.window_start < datetime.now(UTC) - timedelta(hours=2)
            )
        )
        token_result = session.execute(
            delete(AccountToken).where(
                or_(
                    AccountToken.expires_at < cutoff,
                    AccountToken.consumed_at < cutoff,
                )
            )
        )
        failed_email_result = session.execute(
            delete(EmailOutbox).where(
                EmailOutbox.status == "failed",
                EmailOutbox.created_at < cutoff,
            )
        )
    print(f"Removed {result.rowcount or 0} expired/revoked session records.")
    print(f"Removed {rate_limit_result.rowcount or 0} expired rate-limit buckets.")
    print(f"Removed {token_result.rowcount or 0} expired/consumed account tokens.")
    print(f"Removed {failed_email_result.rowcount or 0} old failed email records.")


if __name__ == "__main__":
    main()
