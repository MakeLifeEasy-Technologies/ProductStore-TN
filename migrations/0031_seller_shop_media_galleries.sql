ALTER TABLE seller_media_assets ADD COLUMN content_hash TEXT;
CREATE INDEX ix_seller_media_assets_content_hash
  ON seller_media_assets(seller_id, content_hash);
ALTER TABLE community_media_assets ADD COLUMN content_hash TEXT;
ALTER TABLE community_video_assets ADD COLUMN content_hash TEXT;
CREATE INDEX ix_community_media_assets_content_hash
  ON community_media_assets(owner_user_id, content_hash);
CREATE INDEX ix_community_video_assets_content_hash
  ON community_video_assets(owner_user_id, content_hash);

CREATE TABLE seller_gallery_media (
  id TEXT PRIMARY KEY,
  seller_id TEXT NOT NULL REFERENCES sellers(id) ON DELETE CASCADE,
  media_asset_id TEXT NOT NULL UNIQUE REFERENCES seller_media_assets(id) ON DELETE CASCADE,
  media_kind TEXT NOT NULL CHECK (media_kind IN ('shop_photo', 'shop_video', 'product_photo')),
  product_id TEXT REFERENCES products(id) ON DELETE CASCADE,
  caption TEXT NOT NULL DEFAULT '' CHECK (length(caption) <= 300),
  alt_text TEXT NOT NULL DEFAULT '' CHECK (length(alt_text) <= 200),
  sort_order INTEGER NOT NULL DEFAULT 0 CHECK (sort_order >= 0),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  CHECK ((media_kind = 'product_photo' AND product_id IS NOT NULL) OR
         (media_kind != 'product_photo' AND product_id IS NULL))
);
CREATE INDEX ix_seller_gallery_media_order
  ON seller_gallery_media(seller_id, media_kind, product_id, sort_order, created_at);

CREATE TABLE community_post_media (
  id TEXT PRIMARY KEY,
  post_id TEXT NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
  media_asset_id TEXT NOT NULL UNIQUE REFERENCES community_media_assets(id) ON DELETE CASCADE,
  sort_order INTEGER NOT NULL DEFAULT 0 CHECK (sort_order >= 0),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE INDEX ix_community_post_media_order
  ON community_post_media(post_id, sort_order, created_at);
