CREATE TABLE IF NOT EXISTS saved_products (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  PRIMARY KEY (user_id, product_id)
);
CREATE INDEX IF NOT EXISTS ix_saved_products_user_created ON saved_products(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS followed_sellers (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  seller_id TEXT NOT NULL REFERENCES sellers(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  PRIMARY KEY (user_id, seller_id)
);
CREATE INDEX IF NOT EXISTS ix_followed_sellers_user_created ON followed_sellers(user_id, created_at DESC);
