"""Apply the checked-in D1 migrations to a disposable SQLite database."""

from pathlib import Path
import sqlite3


ROOT = Path(__file__).resolve().parents[1]
MIGRATIONS = sorted((ROOT / "migrations").glob("*.sql"))
EXPECTED_TABLES = {
    "users",
    "orders",
    "order_items",
    "saved_products",
    "followed_sellers",
    "user_chat_keys",
    "conversations",
    "chat_messages",
    "account_tokens",
    "email_sign_in_codes",
    "user_roles",
    "seller_applications",
    "seller_media_assets",
    "admin_role_audit",
    "community_media_assets",
    "community_posts",
    "community_post_likes",
    "community_post_reposts",
    "community_post_reports",
    "product_likes",
    "community_user_follows",
    "user_blocks",
}


def main() -> None:
    if not MIGRATIONS:
        raise SystemExit("No D1 migrations found")

    db = sqlite3.connect(":memory:")
    try:
        for migration in MIGRATIONS:
            db.executescript(migration.read_text(encoding="utf-8"))
            print(f"PASS {migration.name}")

        tables = {
            row[0]
            for row in db.execute("SELECT name FROM sqlite_master WHERE type = 'table'")
        }
        missing = EXPECTED_TABLES - tables
        if missing:
            raise SystemExit(f"Missing expected tables: {', '.join(sorted(missing))}")
        code_columns = {row[1] for row in db.execute("PRAGMA table_info('email_sign_in_codes')")}
        if "purpose" not in code_columns:
            raise SystemExit("Missing email OTP purpose column")
        print(f"PASS expected tables present ({len(EXPECTED_TABLES)})")
        print("PASS email OTP purpose column present")
        user_columns = {row[1] for row in db.execute("PRAGMA table_info('users')")}
        if not {"phone_number", "phone_verified_at"}.issubset(user_columns):
            raise SystemExit("Missing verified phone account columns")
        print("PASS phone account columns present")
        role_sql = db.execute(
            "SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'user_roles'"
        ).fetchone()[0]
        if "'admin'" not in role_sql or "'superadmin'" not in role_sql:
            raise SystemExit("Admin and superadmin roles are not supported")
        print("PASS admin and superadmin role assignments supported")
        db.execute("PRAGMA foreign_keys = OFF")
        db.execute(
            "INSERT INTO community_posts (id, author_user_id, post_type, body) VALUES (?, ?, ?, ?)",
            ("photo-only-post", "test-author", "idea", ""),
        )
        print("PASS photo-only community posts are allowed by the schema")
    finally:
        db.close()


if __name__ == "__main__":
    main()
