CREATE TABLE IF NOT EXISTS seller_media_assets (
  id TEXT PRIMARY KEY,
  seller_id TEXT NOT NULL REFERENCES sellers(id) ON DELETE CASCADE,
  storage_key TEXT NOT NULL UNIQUE,
  content_type TEXT NOT NULL CHECK (content_type IN ('image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm')),
  byte_size INTEGER NOT NULL CHECK (byte_size > 0 AND byte_size <= 41943040),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS ix_seller_media_assets_seller_created
  ON seller_media_assets(seller_id, created_at DESC);
