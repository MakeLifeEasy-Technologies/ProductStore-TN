"""Add durable, retryable email delivery queue."""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "0004_email_outbox"
down_revision: str | None = "0003_account_recovery"
branch_labels: str | Sequence[str] | None = None
depends_on: str | None = None


def upgrade() -> None:
    op.create_table(
        "email_outbox",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("account_token_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("recipient", sa.String(length=320), nullable=False),
        sa.Column("purpose", sa.String(length=24), nullable=False),
        sa.Column("status", sa.String(length=16), server_default="pending", nullable=False),
        sa.Column("attempts", sa.Integer(), server_default="0", nullable=False),
        sa.Column("available_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("locked_until", sa.DateTime(timezone=True), nullable=True),
        sa.Column("last_error", sa.String(length=80), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.CheckConstraint(
            "purpose IN ('password_reset','email_verification')", name="ck_email_outbox_purpose"
        ),
        sa.CheckConstraint("attempts >= 0", name="ck_email_outbox_attempts_nonnegative"),
        sa.CheckConstraint(
            "status IN ('pending','processing','failed')", name="ck_email_outbox_status"
        ),
        sa.ForeignKeyConstraint(["account_token_id"], ["account_tokens.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_email_outbox_status_available", "email_outbox", ["status", "available_at"])


def downgrade() -> None:
    op.drop_index("ix_email_outbox_status_available", table_name="email_outbox")
    op.drop_table("email_outbox")
