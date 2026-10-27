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
    "community_video_assets",
    "community_posts",
    "community_post_likes",
    "community_post_reposts",
    "community_post_reports",
    "product_likes",
    "community_user_follows",
    "user_blocks",
    "user_notifications",
    "admin_notification_campaigns",
    "order_status_events",
    "admin_notification_audit",
    "delivery_applications",
}


def main() -> None:
    if not MIGRATIONS:
        raise SystemExit("No D1 migrations found")

    db = sqlite3.connect(":memory:")
    try:
        for migration in MIGRATIONS:
            if migration.name == "0015_unique_usernames.sql":
                db.execute(
                    "INSERT INTO users (id, email, display_name, google_subject, account_type) VALUES (?, ?, ?, ?, ?)",
                    ("00000000-0000-4000-8000-000000000001", "legacy@example.com", "Legacy Member", "legacy-subject", "buyer"),
                )
            if migration.name == "0022_server_stored_chat.sql":
                db.execute(
                    "INSERT INTO sellers (id, slug, display_name) VALUES (?, ?, ?)",
                    ("legacy-chat-seller", "legacy-chat-seller", "Legacy Chat Seller"),
                )
                db.execute(
                    "INSERT INTO conversations (id, buyer_id, seller_id) VALUES (?, ?, ?)",
                    ("legacy-chat-conversation", "00000000-0000-4000-8000-000000000001", "legacy-chat-seller"),
                )
                db.execute(
                    "INSERT INTO chat_messages (id, conversation_id, sender_id, ciphertext, nonce, salt) VALUES (?, ?, ?, ?, ?, ?)",
                    ("legacy-encrypted-message", "legacy-chat-conversation", "00000000-0000-4000-8000-000000000001", "Y" * 24, "N" * 16, "S" * 22),
                )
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
        community_video_columns = {row[1] for row in db.execute("PRAGMA table_info('community_posts')")}
        if "attachment_video_id" not in community_video_columns:
            raise SystemExit("Missing community video attachment column")
        print(f"PASS expected tables present ({len(EXPECTED_TABLES)})")
        print("PASS email OTP purpose column present")
        chat_message_columns = {row[1] for row in db.execute("PRAGMA table_info('chat_messages')")}
        if "message_text" not in chat_message_columns:
            raise SystemExit("Missing server-stored chat message column")
        legacy_message = db.execute(
            "SELECT ciphertext, message_text FROM chat_messages WHERE id = ?",
            ("legacy-encrypted-message",),
        ).fetchone()
        if legacy_message != ("Y" * 24, None):
            raise SystemExit("Legacy encrypted chat messages were not preserved")
        db.execute(
            "INSERT INTO chat_messages (id, conversation_id, sender_id, message_text) VALUES (?, ?, ?, ?)",
            ("server-chat-message", "legacy-chat-conversation", "00000000-0000-4000-8000-000000000001", "Hello from the new chat"),
        )
        if db.execute(
            "SELECT message_text FROM chat_messages WHERE id = ?",
            ("server-chat-message",),
        ).fetchone()[0] != "Hello from the new chat":
            raise SystemExit("Could not store a server-readable chat message")
        try:
            db.execute(
                "INSERT INTO chat_messages (id, conversation_id, sender_id, message_text, ciphertext, nonce, salt) VALUES (?, ?, ?, ?, ?, ?, ?)",
                ("mixed-chat-message", "legacy-chat-conversation", "00000000-0000-4000-8000-000000000001", "Hello", "Y" * 24, "N" * 16, "S" * 22),
            )
        except sqlite3.IntegrityError:
            pass
        else:
            raise SystemExit("Chat schema accepted mixed plaintext and encrypted message fields")
        print("PASS server-stored messages and preserved legacy encrypted messages")
        user_columns = {row[1] for row in db.execute("PRAGMA table_info('users')")}
        if not {"phone_number", "phone_number_hash", "phone_verified_at"}.issubset(user_columns):
            raise SystemExit("Missing verified phone account columns")
        print("PASS protected phone account columns present")
        phone_hash_index = db.execute(
            "SELECT sql FROM sqlite_master WHERE type = 'index' AND name = 'ux_users_phone_number_hash'"
        ).fetchone()
        if not phone_hash_index or "UNIQUE" not in phone_hash_index[0].upper():
            raise SystemExit("Missing unique keyed phone lookup index")
        print("PASS unique keyed phone lookup index")
        if "username" not in user_columns:
            raise SystemExit("Missing unique username column")
        username_index = db.execute(
            "SELECT sql FROM sqlite_master WHERE type = 'index' AND name = 'ux_users_username'"
        ).fetchone()
        if not username_index or "UNIQUE" not in username_index[0].upper():
            raise SystemExit("Missing unique username index")
        print("PASS unique username column and index present")
        notification_columns = {row[1] for row in db.execute("PRAGMA table_info('user_notifications')")}
        if not {"user_id", "notification_type", "title", "body", "read_at"}.issubset(notification_columns):
            raise SystemExit("Missing persistent user notification columns")
        if "campaign_id" not in notification_columns:
            raise SystemExit("Missing announcement campaign linkage")
        campaign_columns = {row[1] for row in db.execute("PRAGMA table_info('admin_notification_campaigns')")}
        if not {"audience", "recipient_count", "expires_at", "disabled_at", "disabled_by_user_id"}.issubset(campaign_columns):
            raise SystemExit("Missing announcement lifecycle columns")
        delivery_columns = {row[1] for row in db.execute("PRAGMA table_info('delivery_applications')")}
        if not {"user_id", "application_type", "contact_phone_encrypted", "district_code", "status", "reviewed_by_user_id"}.issubset(delivery_columns):
            raise SystemExit("Missing delivery application workflow columns")
        pending_delivery_index = db.execute(
            "SELECT sql FROM sqlite_master WHERE type = 'index' AND name = 'ux_delivery_applications_one_pending'"
        ).fetchone()
        if not pending_delivery_index or "WHERE status = 'submitted'" not in pending_delivery_index[0]:
            raise SystemExit("Missing unique pending-delivery application constraint")
        print("PASS announcement expiry, tracking, disable, and campaign-link columns")
        print("PASS encrypted delivery application and pending-review constraint")
        order_columns = {row[1] for row in db.execute("PRAGMA table_info('orders')")}
        if not {"address_name_encrypted", "address_phone_encrypted", "address_line_encrypted",
                "address_district_encrypted", "address_postal_code_encrypted"}.issubset(order_columns):
            raise SystemExit("Missing encrypted order address columns")
        application_columns = {row[1] for row in db.execute("PRAGMA table_info('seller_applications')")}
        if "business_address_encrypted" not in application_columns:
            raise SystemExit("Missing encrypted seller business address column")
        if not {"email_encrypted", "email_hash"}.issubset(user_columns):
            raise SystemExit("Missing encrypted account email columns")
        email_hash_index = db.execute(
            "SELECT sql FROM sqlite_master WHERE type = 'index' AND name = 'ux_users_email_hash'"
        ).fetchone()
        if not email_hash_index or "UNIQUE" not in email_hash_index[0].upper():
            raise SystemExit("Missing unique keyed email lookup index")
        print("PASS notification and encrypted personal-data columns present")
        legacy_username = db.execute(
            "SELECT username FROM users WHERE id = ?",
            ("00000000-0000-4000-8000-000000000001",),
        ).fetchone()[0]
        if legacy_username != "member_00000000000040008000000":
            raise SystemExit(f"Unexpected generated legacy username: {legacy_username}")
        try:
            db.execute(
                "INSERT INTO users (id, email, display_name, google_subject, account_type, username) VALUES (?, ?, ?, ?, ?, ?)",
                ("00000000-0000-4000-8000-000000000002", "duplicate@example.com", "Duplicate", "duplicate-subject", "buyer", legacy_username.upper()),
            )
        except sqlite3.IntegrityError:
            pass
        else:
            raise SystemExit("Duplicate case-insensitive usernames were accepted")
        print("PASS legacy username backfill and case-insensitive uniqueness")
        if "innovate_score" not in user_columns:
            raise SystemExit("Missing server-maintained Innovate Score column")
        seller_columns = {row[1] for row in db.execute("PRAGMA table_info('sellers')")}
        if not {"delivery_radius_km", "delivery_over_30", "contact_enabled"}.issubset(seller_columns):
            raise SystemExit("Missing seller delivery or contact preference columns")
        print("PASS seller delivery limit, contact preference, and Innovate Score columns")
        db.execute(
            "INSERT INTO users (id, email, display_name, google_subject, account_type, username) VALUES (?, ?, ?, ?, ?, ?)",
            ("00000000-0000-4000-8000-000000000003", "second@example.com", "Second Member", "second-subject", "buyer", "second.member"),
        )
        db.execute(
            "INSERT INTO sellers (id, slug, display_name, delivery_radius_km, delivery_over_30) VALUES (?, ?, ?, ?, ?)",
            ("delivery-seller", "delivery-seller", "Delivery Seller", 30, 1),
        )
        if db.execute("SELECT contact_enabled FROM sellers WHERE id = ?", ("delivery-seller",)).fetchone()[0] != 0:
            raise SystemExit("Seller shopper messages must be disabled by default")
        try:
            db.execute(
                "INSERT INTO sellers (id, slug, display_name, delivery_radius_km, delivery_over_30) VALUES (?, ?, ?, ?, ?)",
                ("invalid-delivery-seller", "invalid-delivery", "Invalid Delivery", 31, 0),
            )
        except sqlite3.IntegrityError:
            pass
        else:
            raise SystemExit("Seller delivery limit accepted a value above 30 km")
        db.execute(
            "INSERT INTO community_posts (id, author_user_id, post_type, body) VALUES (?, ?, ?, ?)",
            ("innovate-score-post", "00000000-0000-4000-8000-000000000001", "idea", "A public product idea"),
        )
        db.execute(
            "INSERT INTO community_post_likes (post_id, user_id) VALUES (?, ?)",
            ("innovate-score-post", "00000000-0000-4000-8000-000000000003"),
        )
        db.execute(
            "INSERT INTO community_post_reposts (post_id, user_id) VALUES (?, ?)",
            ("innovate-score-post", "00000000-0000-4000-8000-000000000003"),
        )
        scores = dict(db.execute(
            "SELECT id, innovate_score FROM users WHERE id IN (?, ?)",
            ("00000000-0000-4000-8000-000000000001", "00000000-0000-4000-8000-000000000003"),
        ).fetchall())
        if scores != {"00000000-0000-4000-8000-000000000001": 3, "00000000-0000-4000-8000-000000000003": 2}:
            raise SystemExit(f"Unexpected like/repost Innovate Scores: {scores}")
        db.execute("UPDATE sellers SET contact_enabled = 1 WHERE id = ?", ("delivery-seller",))
        if db.execute("SELECT contact_enabled FROM sellers WHERE id = ?", ("delivery-seller",)).fetchone()[0] != 1:
            raise SystemExit("Seller contact preference could not be enabled")
        db.execute(
            "INSERT OR IGNORE INTO community_post_likes (post_id, user_id) VALUES (?, ?)",
            ("innovate-score-post", "00000000-0000-4000-8000-000000000003"),
        )
        db.execute(
            "INSERT OR IGNORE INTO community_post_reposts (post_id, user_id) VALUES (?, ?)",
            ("innovate-score-post", "00000000-0000-4000-8000-000000000003"),
        )
        scores_after_repeat = dict(db.execute(
            "SELECT id, innovate_score FROM users WHERE id IN (?, ?)",
            ("00000000-0000-4000-8000-000000000001", "00000000-0000-4000-8000-000000000003"),
        ).fetchall())
        if scores_after_repeat != scores:
            raise SystemExit("Repeated likes or reposts awarded duplicate Innovate Score")
        db.execute("DELETE FROM community_post_likes WHERE post_id = ?", ("innovate-score-post",))
        db.execute("DELETE FROM community_post_reposts WHERE post_id = ?", ("innovate-score-post",))
        print("PASS idempotent Innovate Score triggers and delivery bound")
        role_sql = db.execute(
            "SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'user_roles'"
        ).fetchone()[0]
        if "'admin'" not in role_sql or "'superadmin'" not in role_sql:
            raise SystemExit("Admin and superadmin roles are not supported")
        print("PASS admin and superadmin role assignments supported")
        db.execute(
            "INSERT INTO user_roles (id, user_id, role_code) VALUES (?, ?, ?)",
            ("role-owner", "00000000-0000-4000-8000-000000000001", "superadmin"),
        )
        try:
            db.execute(
                "INSERT INTO user_roles (id, user_id, role_code) VALUES (?, ?, ?)",
                ("role-second-owner", "00000000-0000-4000-8000-000000000003", "superadmin"),
            )
        except sqlite3.IntegrityError:
            pass
        else:
            raise SystemExit("Multiple active superadmin roles were accepted")
        print("PASS only one active superadmin is allowed")
        db.execute("PRAGMA foreign_keys = OFF")
        db.execute(
            "INSERT INTO community_posts (id, author_user_id, post_type, body) VALUES (?, ?, ?, ?)",
            ("photo-only-post", "test-author", "idea", ""),
        )
        db.execute(
            "INSERT INTO community_video_assets (id, owner_user_id, storage_key, content_type, byte_size) VALUES (?, ?, ?, ?, ?)",
            ("video-asset", "test-author", "community/test-author/video.webm", "video/webm", 41943040),
        )
        db.execute(
            "INSERT INTO community_posts (id, author_user_id, post_type, body, attachment_video_id) VALUES (?, ?, ?, ?, ?)",
            ("video-post", "test-author", "update", "", "video-asset"),
        )
        if db.execute(
            "SELECT attachment_video_id FROM community_posts WHERE id = ?",
            ("video-post",),
        ).fetchone()[0] != "video-asset":
            raise SystemExit("Community video attachment could not be saved")
        try:
            db.execute(
                "INSERT INTO community_video_assets (id, owner_user_id, storage_key, content_type, byte_size) VALUES (?, ?, ?, ?, ?)",
                ("oversized-video", "test-author", "community/test-author/oversized.webm", "video/webm", 41943041),
            )
        except sqlite3.IntegrityError:
            pass
        else:
            raise SystemExit("Community video schema accepted a file above 40 MB")
        print("PASS community image-only and video posts, 40 MB video constraint")
    finally:
        db.close()


if __name__ == "__main__":
    main()
