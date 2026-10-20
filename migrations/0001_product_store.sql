CREATE TABLE IF NOT EXISTS districts (
  id INTEGER PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  name_en TEXT NOT NULL UNIQUE,
  state_code TEXT NOT NULL DEFAULT 'TN',
  is_active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  display_name TEXT NOT NULL,
  bio TEXT NOT NULL DEFAULT '',
  shopping_district_id INTEGER REFERENCES districts(id) ON DELETE SET NULL,
  google_subject TEXT NOT NULL UNIQUE,
  account_type TEXT NOT NULL CHECK (account_type IN ('buyer', 'seller', 'admin')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS sellers (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  home_district_id INTEGER REFERENCES districts(id) ON DELETE SET NULL,
  plan_code TEXT NOT NULL DEFAULT 'local_free',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'suspended')),
  bio TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS seller_members (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  seller_id TEXT NOT NULL REFERENCES sellers(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'owner',
  status TEXT NOT NULL DEFAULT 'active',
  UNIQUE (user_id, seller_id)
);

CREATE TABLE IF NOT EXISTS auth_sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  csrf_token TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  revoked_at INTEGER
);
CREATE INDEX IF NOT EXISTS ix_auth_sessions_user_expiry ON auth_sessions(user_id, expires_at);

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  seller_id TEXT NOT NULL REFERENCES sellers(id) ON DELETE RESTRICT,
  category_id TEXT NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  name TEXT NOT NULL CHECK (length(name) BETWEEN 2 AND 160),
  description TEXT NOT NULL DEFAULT '',
  media_url TEXT,
  media_type TEXT NOT NULL DEFAULT 'image' CHECK (media_type IN ('image', 'video')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('draft', 'active', 'archived')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE INDEX IF NOT EXISTS ix_products_status_created ON products(status, created_at DESC, id DESC);
CREATE INDEX IF NOT EXISTS ix_products_seller_status ON products(seller_id, status);
CREATE INDEX IF NOT EXISTS ix_products_category_status ON products(category_id, status);

CREATE TABLE IF NOT EXISTS product_variants (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  price_paise INTEGER NOT NULL CHECK (price_paise > 0),
  compare_at_price_paise INTEGER,
  currency TEXT NOT NULL DEFAULT 'INR',
  unit_label TEXT NOT NULL DEFAULT '1 piece',
  available_quantity INTEGER NOT NULL DEFAULT 0 CHECK (available_quantity >= 0),
  is_active INTEGER NOT NULL DEFAULT 1,
  CHECK (compare_at_price_paise IS NULL OR compare_at_price_paise >= price_paise)
);
CREATE INDEX IF NOT EXISTS ix_product_variants_product ON product_variants(product_id, is_active);

CREATE TABLE IF NOT EXISTS auth_rate_limits (
  bucket_key TEXT PRIMARY KEY,
  bucket_start INTEGER NOT NULL,
  request_count INTEGER NOT NULL
);

INSERT OR IGNORE INTO districts (code, name_en) VALUES
  ('ARIYALUR', 'Ariyalur'), ('CHENGALPATTU', 'Chengalpattu'), ('CHENNAI', 'Chennai'),
  ('COIMBATORE', 'Coimbatore'), ('CUDDALORE', 'Cuddalore'), ('DHARMAPURI', 'Dharmapuri'),
  ('DINDIGUL', 'Dindigul'), ('ERODE', 'Erode'), ('KALLAKURICHI', 'Kallakurichi'),
  ('KANCHEEPURAM', 'Kancheepuram'), ('KANNIYAKUMARI', 'Kanniyakumari'), ('KARUR', 'Karur'),
  ('KRISHNAGIRI', 'Krishnagiri'), ('MADURAI', 'Madurai'), ('MAYILADUTHURAI', 'Mayiladuthurai'),
  ('NAGAPATTINAM', 'Nagapattinam'), ('NAMAKKAL', 'Namakkal'), ('NILGIRIS', 'Nilgiris'),
  ('PERAMBALUR', 'Perambalur'), ('PUDUKKOTTAI', 'Pudukkottai'),
  ('RAMANATHAPURAM', 'Ramanathapuram'), ('RANIPET', 'Ranipet'), ('SALEM', 'Salem'),
  ('SIVAGANGA', 'Sivaganga'), ('TENKASI', 'Tenkasi'), ('THANJAVUR', 'Thanjavur'),
  ('THENI', 'Theni'), ('THOOTHUKUDI', 'Thoothukudi'),
  ('TIRUCHIRAPPALLI', 'Tiruchirappalli'), ('TIRUNELVELI', 'Tirunelveli'),
  ('TIRUPATHUR', 'Tirupathur'), ('TIRUPPUR', 'Tiruppur'), ('TIRUVALLUR', 'Tiruvallur'),
  ('TIRUVANNAMALAI', 'Tiruvannamalai'), ('TIRUVARUR', 'Tiruvarur'), ('VELLORE', 'Vellore'),
  ('VILUPPURAM', 'Viluppuram'), ('VIRUDHUNAGAR', 'Virudhunagar');

INSERT OR IGNORE INTO categories (id, code, name, sort_order) VALUES
  ('df3545b0-6941-45d5-a001-000000000001', 'food', 'Food & pantry', 0),
  ('df3545b0-6941-45d5-a001-000000000002', 'textiles', 'Wear & weave', 1),
  ('df3545b0-6941-45d5-a001-000000000003', 'home', 'Home & living', 2),
  ('df3545b0-6941-45d5-a001-000000000004', 'fresh', 'Fresh picks', 3),
  ('df3545b0-6941-45d5-a001-000000000005', 'bike', 'Bike & ride', 4),
  ('df3545b0-6941-45d5-a001-000000000006', 'beauty', 'Beauty & care', 5),
  ('df3545b0-6941-45d5-a001-000000000007', 'wall-art', 'Wall stickers', 6),
  ('df3545b0-6941-45d5-a001-000000000008', 'fan-art', 'Fan stickers', 7);
