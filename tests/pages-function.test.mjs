import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const source = await readFile(new URL('../functions/api/v1/[[path]].js', import.meta.url), 'utf8');
const { onRequest } = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);

const productRow = {
  id: 'product-id',
  seller_id: 'seller-id',
  seller_name: 'Local Maker',
  seller_slug: 'local-maker',
  seller_status: 'active',
  delivery_radius_km: 10,
  delivery_over_30: 0,
  name: 'Filter coffee',
  description: 'Small batch coffee',
  status: 'active',
  media_url: null,
  media_type: 'image',
  created_at: '2025-01-01T00:00:00Z',
  category_id: 'category-id',
  category_code: 'food',
  category_name: 'Food & pantry',
  variant_id: 'variant-id',
  price_paise: 25000,
  compare_at_price_paise: null,
  unit_label: '250 g',
  available_quantity: 2,
};

function mockEnv({
  accountCount = 0,
  accountCountsByType = {},
  productCount = 0,
  sellerMediaCount = 0,
  communityMediaCount = 0,
  communityVideoMediaCount = 0,
  signupInsertChanges = 1,
  productInsertChanges = 1,
  sellerMediaInsertChanges = 1,
  communityMediaInsertChanges = 1,
  sellerInsertChanges = 1,
  adminGrantChanges = 1,
  communityFeaturesEnabled = false,
  calls = [],
  userInserts = [],
  usernamesInUse = [],
  accountByEmail = null,
  passwordLoginUser = null,
  adminSellerRows = [],
  publicSellerRow = null,
  sellerFollowerRows = [],
  sellerFollowerCount = 0,
  publicSellerProducts = [productRow],
  productMediaProduct = null,
  productGalleryRows = [],
  productPostRows = [],
  productPostPhotoRows = [],
  publicCommunityUser = null,
  publicCommunityPosts = [],
  discoverySellerRows = [],
  communityFeedRows = [],
  districtRows = [],
} = {}) {
  const db = {
    prepare(sql) {
      calls.push(sql);
      let values = [];
      return {
        sql,
        bind(...boundValues) {
          values = boundValues;
          return this;
        },
        async first() {
          if (sql.includes('RETURNING request_count')) return { request_count: 1 };
          if ((sql.includes('FROM users') && sql.includes('email_hash = ?')) ||
              sql.includes('FROM users WHERE email = ? COLLATE NOCASE')) {
            return accountByEmail;
          }
          if (sql.includes('SELECT id, password_hash, email_verified_at, status FROM users WHERE username =')) {
            return passwordLoginUser;
          }
          if (sql.includes('FROM sellers s') && sql.includes('JOIN seller_members sm')) return publicSellerRow;
          if (sql.includes('FROM users u LEFT JOIN districts d ON d.id = u.shopping_district_id')) {
            return publicCommunityUser;
          }
          if (sql.includes('SELECT p.id, p.seller_id, p.name, p.media_url, p.media_type') &&
              sql.includes('FROM products p JOIN sellers s')) return productMediaProduct;
          if (sql.includes('SELECT COUNT(*) AS total_count FROM followed_sellers')) return { total_count: sellerFollowerCount };
          if (sql.includes('SELECT COUNT(*) AS account_count FROM users WHERE account_type = ?')) {
            return { account_count: accountCountsByType[values[0]] || 0 };
          }
          if (sql.includes('SELECT COUNT(*) AS account_count FROM users')) return { account_count: accountCount };
          if (sql.includes('SELECT COUNT(*) AS asset_count FROM products')) return { asset_count: productCount };
          if (sql.includes('SELECT COUNT(*) AS asset_count FROM seller_media_assets')) return { asset_count: sellerMediaCount };
          if (sql.includes('SELECT COUNT(*) AS asset_count FROM community_media_assets')) return { asset_count: communityMediaCount };
          if (sql.includes('SELECT COUNT(*) AS asset_count FROM community_video_assets')) return { asset_count: communityVideoMediaCount };
          if (sql.includes('SELECT id FROM community_video_assets WHERE id =')) return { id: call.values[0] };
          if (sql.includes('SELECT id FROM users WHERE username = ?')) {
            return usernamesInUse.some((username) => username.toLowerCase() === String(values[0]).toLowerCase())
              ? { id: 'existing-user' }
              : null;
          }
          if (sql.includes('FROM seller_media_assets WHERE id =')) {
            return { storage_key: 'seller-id/media-id.png', content_type: 'image/png', byte_size: 3 };
          }
          return sql.includes('SELECT 1') ? { value: 1 } : null;
        },
        async all() {
          if (sql.includes('FROM districts d') && sql.includes('seller_count')) return { results: districtRows };
          if (sql.includes('FROM followed_sellers fs JOIN users u')) return { results: sellerFollowerRows };
          if (sql.includes('FROM seller_gallery_media gm JOIN seller_media_assets a') &&
              sql.includes('gm.product_id = ?')) return { results: productGalleryRows };
          if (sql.includes('FROM community_posts tagged_post')) return { results: productPostRows };
          if (sql.includes('FROM community_post_media pm JOIN community_media_assets a')) {
            return { results: productPostPhotoRows };
          }
          if (sql.includes("WHERE p.author_user_id = ? AND p.status = 'published'")) {
            return { results: publicCommunityPosts };
          }
          if (sql.includes('FROM community_posts p')) return { results: communityFeedRows };
          if (sql.includes('FROM sellers s') && sql.includes('s.bio, s.avatar_media_id')) {
            return { results: discoverySellerRows };
          }
          if (sql.includes('FROM sellers s') && sql.includes('seller_applications sa')) {
            return { results: adminSellerRows };
          }
          if (sql.includes('FROM sellers s')) return { results: [] };
          return sql.includes('FROM products') ? { results: publicSellerProducts } : { results: [] };
        },
        async run() {
          if (sql.startsWith('INSERT INTO users')) userInserts.push({ sql, values });
          const changes = sql.includes('INSERT INTO users') ? signupInsertChanges
            : sql.includes('INSERT INTO seller_media_assets') ? sellerMediaInsertChanges
              : sql.includes('INSERT INTO community_media_assets') ? communityMediaInsertChanges
                : sql.includes('INSERT INTO products') ? productInsertChanges : 1;
          return { meta: { changes } };
        },
      };
    },
    async batch(statements) {
      return statements.map((statement, index) => ({
        meta: {
          changes: index === 0 && statement.sql?.includes('INSERT INTO sellers') ? sellerInsertChanges
            : index === 0 && statement.sql?.includes('INSERT INTO user_roles') ? adminGrantChanges
              : index === 0 && statement.sql?.includes('INSERT INTO products') ? productInsertChanges
                : 1,
        },
      }));
    },
  };
  return {
    DB: db,
    GOOGLE_CLIENT_ID: 'test-client',
    PHONE_DATA_KEY: '01'.repeat(32),
    PERSONAL_DATA_KEY: '02'.repeat(32),
    COMMUNITY_FEATURES_ENABLED: communityFeaturesEnabled ? 'true' : 'false',
    userInserts,
    calls,
  };
}

async function sessionCookie(rawToken) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(rawToken));
  const hash = Buffer.from(digest).toString('base64url');
  return { hash, cookie: `mle_session=${rawToken}` };
}

async function encryptedPersonalDataForTest(value, context) {
  const rootKey = Uint8Array.from('02'.repeat(32).match(/.{2}/g), (byte) => Number.parseInt(byte, 16));
  const keyMaterial = await crypto.subtle.importKey('raw', rootKey, 'HKDF', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey({
    name: 'HKDF',
    hash: 'SHA-256',
    salt: new TextEncoder().encode('MakeLifeEasy Product Store personal data v1'),
    info: new TextEncoder().encode(`personal-data-${context}-v1`),
  }, keyMaterial, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    new TextEncoder().encode(value),
  );
  return `pii:v1:${Buffer.from(iv).toString('base64url')}:${Buffer.from(ciphertext).toString('base64url')}`;
}

function authenticatedEnv({
  accountType = 'seller',
  sellerStatus = 'active',
  memberRole = 'owner',
  sellerMembershipExists = true,
  superadmin = false,
  sellerContactEnabled = true,
  followsSeller = false,
  productCount = 0,
  savedProductRows = [],
  sellerMediaCount = 0,
  communityMediaCount = 0,
  communityVideoMediaCount = 0,
  communityPost = { id: '00000000-0000-4000-8000-000000000099', author_user_id: 'post-author-id', status: 'published' },
  communityPhotoAssets = [],
  communityReport = { id: '00000000-0000-4000-8000-000000000098' },
  reportInsertChanges = 1,
  productInsertChanges = 1,
  adminGrantChanges = 1,
  legacyPhoneUsers = [],
  legacySellerContacts = [],
  chatMessages = [],
  sellerNotificationUsers = [],
  adminSellerRows = [],
  adminCategoryRows = [],
  categoryInsertChanges = 1,
  deliveryApplicationInsertChanges = 1,
} = {}) {
  const userId = '00000000-0000-4000-8000-000000000001';
  const sellerId = 'seller-id';
  const csrfToken = 'csrf-token';
  const calls = [];
  const batchStatements = [];
  let profileSetupCompleted = false;
  const db = {
    prepare(sql) {
      const call = { sql, values: [] };
      calls.push(call);
      return {
        sql,
        bind(...values) {
          call.values = values;
          this.values = values;
          return this;
        },
        async first() {
          if (sql.includes('RETURNING request_count')) return { request_count: 1 };
          if (sql.includes('FROM auth_sessions')) return { id: 'session-id', user_id: userId, csrf_token: csrfToken };
          if (sql.includes('SELECT COUNT(*) AS asset_count FROM products')) return { asset_count: productCount };
          if (sql.includes('SELECT COUNT(*) AS asset_count FROM seller_media_assets')) return { asset_count: sellerMediaCount };
          if (sql.includes('SELECT COUNT(*) AS asset_count FROM community_media_assets')) return { asset_count: communityMediaCount };
          if (sql.includes('SELECT COUNT(*) AS asset_count FROM community_video_assets')) return { asset_count: communityVideoMediaCount };
          if (sql.includes('SELECT id FROM community_video_assets WHERE id =')) return { id: call.values[0] };
          if (sql.includes('SELECT id FROM community_media_assets WHERE id =')) {
            return communityPhotoAssets.includes(call.values[0]) ? { id: call.values[0] } : null;
          }
          if (sql.includes('SELECT id, author_user_id, status FROM community_posts WHERE id =')) return communityPost;
          if (sql.includes("FROM community_post_reports\n      WHERE id = ? AND post_id = ? AND status = 'open'")) return communityReport;
          if (sql.includes('SELECT id FROM categories WHERE code =')) return { id: 'category-id' };
          if (sql.includes('SELECT COALESCE(MAX(sort_order), -1) + 1 AS sort_order FROM categories')) return { sort_order: 8 };
          if (sql.includes('FROM products p')) return productRow;
          if (sql.includes('SELECT buyer_id, order_number FROM orders')) return { buyer_id: 'shopper-user-id', order_number: 'MLE-TEST-ORDER' };
          if (sql.includes('SELECT public_key_jwk FROM user_chat_keys')) return { public_key_jwk: '{"kty":"EC","crv":"P-256","x":"x","y":"y"}' };
          if (sql.includes('FROM sellers s JOIN seller_members sm')) return { id: sellerId, display_name: 'Test Shop', owner_id: 'seller-owner-id', contact_enabled: sellerContactEnabled ? 1 : 0 };
          if (sql.includes('FROM conversations c JOIN sellers s')) return { id: 'conversation-id', buyer_id: userId, seller_id: sellerId, contact_enabled: sellerContactEnabled ? 1 : 0, is_buyer: accountType === 'buyer' ? 1 : 0 };
          if (sql.includes('FROM followed_sellers')) return followsSeller ? { value: 1 } : null;
          if (sql.includes('SELECT id FROM conversations WHERE buyer_id')) return { id: 'conversation-id' };
          if (sql.includes('SELECT id, status, email_verified_at FROM users WHERE id =')) {
            return { id: call.values[0], status: 'active', email_verified_at: '2026-10-22T00:00:00Z' };
          }
          if (sql.includes('SELECT id, account_type FROM users WHERE id =')) {
            return { id: call.values[0], account_type: 'buyer' };
          }
          if (sql.includes('FROM districts WHERE is_active = 1 AND name_en =')) return { id: 3 };
          if (sql.includes('SELECT code FROM districts WHERE code = ? AND is_active = 1')) return { code: call.values[0] };
          if (sql.includes('FROM users u')) {
            return {
              id: userId, username: 'test.user', display_name: 'Test User', email: 'test@example.com', bio: '',
              account_type: accountType, status: 'active', email_verified_at: '2026-10-22T00:00:00Z',
              profile_setup_completed_at: profileSetupCompleted ? '2026-10-22T00:00:00Z' : null, shopping_district_id: null,
            };
          }
          if (sql.includes('FROM seller_members sm JOIN sellers s')) {
            if (accountType === 'buyer' || !sellerMembershipExists || !sql.includes("sm.role = 'owner'") || memberRole !== 'owner') return null;
            return { id: sellerId, display_name: 'Test Shop', slug: 'test-shop', status: sellerStatus };
          }
          return null;
        },
        async run() {
          if (sql.includes('UPDATE users SET profile_setup_completed_at')) profileSetupCompleted = true;
          return { meta: { changes: sql.includes('INSERT INTO users') ? signupInsertChanges
            : sql.includes('INSERT OR IGNORE INTO categories') ? categoryInsertChanges : 1 } };
        },
        async batch(statements) {
          return statements.map((statement, index) => ({
            meta: {
              changes: index === 0 && statement.sql?.includes('INSERT INTO products') ? productInsertChanges
                : index === 0 && statement.sql?.includes('INSERT INTO user_roles') ? adminGrantChanges
                  : 1,
            },
          }));
        },
        async all() {
          if (sql.includes('FROM products p JOIN saved_products sp')) return { results: savedProductRows };
          if (sql.includes('FROM sellers s') && sql.includes('seller_applications sa')) return { results: adminSellerRows };
          if (sql.includes('FROM categories')) return { results: adminCategoryRows };
          if (sql.includes('FROM chat_messages m')) return { results: chatMessages };
          if (sql.includes('SELECT user_id FROM seller_members')) return { results: sellerNotificationUsers.map((user_id) => ({ user_id })) };
          if (sql.includes('SELECT id, phone_number FROM users')) return { results: legacyPhoneUsers };
          if (sql.includes('SELECT id, contact_phone FROM seller_applications')) return { results: legacySellerContacts };
          if (sql.includes('FROM user_roles')) return { results: superadmin && call.values[0] === userId ? [{ role_code: 'superadmin' }] : [] };
          if (sql.includes('FROM seller_members sm JOIN sellers s')) return { results: [] };
          if (sql.includes('FROM orders o')) return { results: [] };
          return { results: [] };
        },
      };
    },
    async batch(statements) {
      batchStatements.push(statements);
      return statements.map((statement, index) => ({
        meta: {
          changes: index === 0 && statement.sql?.includes('INSERT OR IGNORE INTO community_post_reports') ? reportInsertChanges
            : index === 0 && statement.sql?.includes('INSERT INTO products') ? productInsertChanges
          : index === 0 && statement.sql?.includes('INSERT INTO delivery_applications') ? deliveryApplicationInsertChanges
          : index === 0 && statement.sql?.includes('INSERT INTO user_roles') ? adminGrantChanges
            : 1,
        },
      }));
    },
  };
  return {
    env: { DB: db, PHONE_DATA_KEY: '01'.repeat(32), PERSONAL_DATA_KEY: '02'.repeat(32) },
    calls,
    batchStatements,
    csrfToken,
    userId,
    sellerId,
  };
}

test('seller follower list uses bounded pagination and reports the total', async () => {
  const env = mockEnv({
    publicSellerRow: { id: 'seller-id' },
    sellerFollowerRows: [{ id: 'member-id', username: 'local.member', display_name: 'Local Member' }],
    sellerFollowerCount: 25,
  });
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/sellers/local-shop/followers?limit=10&offset=10'),
    env,
  });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    items: [{ id: 'member-id', username: 'local.member', display_name: 'Local Member' }],
    total: 25,
    limit: 10,
    offset: 10,
    next_offset: 11,
  });
});

test('seller follower list rejects invalid pagination and unknown shops', async () => {
  const env = mockEnv({ publicSellerRow: { id: 'seller-id' } });
  const invalid = await onRequest({
    request: new Request('https://store.example/api/v1/sellers/local-shop/followers?limit=51'),
    env,
  });
  assert.equal(invalid.status, 422);
  const missing = await onRequest({
    request: new Request('https://store.example/api/v1/sellers/missing-shop/followers'),
    env: mockEnv(),
  });
  assert.equal(missing.status, 404);
});

test('readiness route checks D1 and returns ready', async () => {
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/health/ready'),
    env: mockEnv(),
  });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: 'ready', database: 'ok' });
});

test('district list reports shops with available published products', async () => {
  const districtRows = [
    { id: 11, code: 'KANNIYAKUMARI', name_en: 'Kanniyakumari', name_ta: 'கன்னியாகுமரி', state_code: 'TN', is_active: 1, seller_count: 2 },
    { id: 3, code: 'CHENNAI', name_en: 'Chennai', name_ta: 'சென்னை', state_code: 'TN', is_active: 1, seller_count: 0 },
  ];
  const env = mockEnv({ districtRows });
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/districts'),
    env,
  });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), districtRows);
  assert.ok(env.calls.some((sql) => sql.includes("p.status = 'active'") &&
    sql.includes('v.available_quantity > 0') && sql.includes("sm.role = 'owner'")));
});

test('administrator category management lists categories and creates bilingual entries', async () => {
  const auth = authenticatedEnv({
    accountType: 'admin',
    adminCategoryRows: [{ id: 'category-id', code: 'pantry', name: 'Pantry', name_ta: 'மளிகை', is_active: 1, sort_order: 8 }],
  });
  const { cookie } = await sessionCookie('admin-category-session');
  const listed = await onRequest({
    request: new Request('https://store.example/api/v1/admin/categories', {
      headers: { Cookie: cookie },
    }),
    env: auth.env,
  });
  assert.equal(listed.status, 200);
  assert.deepEqual((await listed.json()).items, [{
    id: 'category-id',
    code: 'pantry',
    name: 'Pantry',
    name_ta: 'மளிகை',
    is_active: 1,
    sort_order: 8,
  }]);

  const created = await onRequest({
    request: new Request('https://store.example/api/v1/admin/categories', {
      method: 'POST',
      headers: {
        Origin: 'https://store.example',
        Cookie: cookie,
        'X-CSRF-Token': auth.csrfToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name: 'Handmade Soaps', name_ta: 'கைவினை சோப்புகள்' }),
    }),
    env: auth.env,
  });
  assert.equal(created.status, 201);
  const createdCategory = await created.json();
  assert.match(createdCategory.id, /^[0-9a-f-]{36}$/i);
  assert.deepEqual({ ...createdCategory, id: undefined }, {
    id: undefined,
    code: 'handmade-soaps',
    name: 'Handmade Soaps',
    name_ta: 'கைவினை சோப்புகள்',
    is_active: true,
  });
});

test('shopper cannot manage categories and duplicate category codes are rejected', async () => {
  const shopper = authenticatedEnv({ accountType: 'buyer' });
  const { cookie } = await sessionCookie('shopper-category-session');
  const forbidden = await onRequest({
    request: new Request('https://store.example/api/v1/admin/categories', {
      headers: { Cookie: cookie },
    }),
    env: shopper.env,
  });
  assert.equal(forbidden.status, 403);

  const admin = authenticatedEnv({ accountType: 'admin', categoryInsertChanges: 0 });
  const adminSession = await sessionCookie('duplicate-category-session');
  const duplicate = await onRequest({
    request: new Request('https://store.example/api/v1/admin/categories', {
      method: 'POST',
      headers: {
        Origin: 'https://store.example',
        Cookie: adminSession.cookie,
        'X-CSRF-Token': admin.csrfToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name: 'Food & Pantry', name_ta: 'உணவு' }),
    }),
    env: admin.env,
  });
  assert.equal(duplicate.status, 409);
});

test('username availability canonicalizes handles and returns available suggestions', async () => {
  const available = await onRequest({
    request: new Request('https://store.example/api/v1/auth/username-availability?username=%40Local.Maker'),
    env: mockEnv({ usernamesInUse: ['local.maker'] }),
  });

  const result = await available.json();
  assert.equal(available.status, 200);
  assert.deepEqual(result, { username: 'local.maker', available: false, suggestion: 'local.maker_2' });

  const invalid = await onRequest({
    request: new Request('https://store.example/api/v1/auth/username-availability?username=ab'),
    env: mockEnv(),
  });
  assert.equal(invalid.status, 422);
});

test('password sign-in reports when no account exists for the username', async () => {
  const calls = [];
  const env = mockEnv({ calls });
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/auth/login', {
      method: 'POST',
      headers: { Origin: 'https://store.example', 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'Local.Maker', password: 'test-password' }),
    }),
    env,
  });

  assert.equal(response.status, 404);
  assert.match((await response.json()).error.message, /no account was found for that username/i);
  assert.ok(calls.includes('SELECT id, password_hash, email_verified_at, status FROM users WHERE username = ? COLLATE NOCASE'));
});

test('password sign-in rejects an incorrect password without a runtime error', async () => {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode('the-correct-password'), 'PBKDF2', false, ['deriveBits']);
  const derived = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 100_000 }, key, 256);
  const passwordHash = `pbkdf2-sha256$100000$${Buffer.from(salt).toString('base64url')}$${Buffer.from(derived).toString('base64url')}`;
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/auth/login', {
      method: 'POST',
      headers: { Origin: 'https://store.example', 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'local.maker', password: 'the-wrong-password' }),
    }),
    env: mockEnv({ passwordLoginUser: {
      id: 'existing-user', password_hash: passwordHash, email_verified_at: '2026-10-22T00:00:00Z', status: 'active',
    } }),
  });

  assert.equal(response.status, 401);
  assert.match((await response.json()).error.message, /password does not match/i);
});

test('signup enforces shopper and seller pilot caps before account creation', async () => {
  for (const [accountType, currentCount, totalCount, limitName] of [
    ['buyer', 40, 0, /40-shopper account limit/],
    ['seller', 10, 0, /10-seller account limit/],
    ['buyer', 0, 50, /50-account limit/],
  ]) {
    const calls = [];
    const env = mockEnv({ accountCount: totalCount, accountCountsByType: { [accountType]: currentCount }, calls });
    env.RESEND_API_KEY = 'test-key';
    env.AUTH_EMAIL_FROM = 'Store <hello@example.com>';
    const response = await onRequest({
      request: new Request('https://store.example/api/v1/auth/signup', {
        method: 'POST',
        headers: { Origin: 'https://store.example', 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: `${accountType}@example.com`,
          name: 'Pilot Test',
          username: `${accountType}.test`,
          password: 'a-secure-password-123',
          account_type: accountType,
          store_name: accountType === 'seller' ? 'Pilot Shop' : undefined,
        }),
      }),
      env,
    });

    const result = await response.json();
    assert.equal(response.status, 409);
    assert.match(result.error.message, limitName);
    assert.equal(calls.some((sql) => sql.startsWith('INSERT INTO users')), false);
  }
});

test('new account email addresses are encrypted and stored with a keyed lookup only', async () => {
  const userInserts = [];
  const originalFetch = globalThis.fetch;
  const sentEmails = [];
  globalThis.fetch = async (_url, options) => {
    sentEmails.push(JSON.parse(options.body));
    return new Response(null, { status: 200 });
  };
  try {
    const response = await onRequest({
      request: new Request('https://store.example/api/v1/auth/signup', {
        method: 'POST',
        headers: { Origin: 'https://store.example', 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'private.member@example.com',
          name: 'Private Member',
          username: 'private.member',
          password: 'a-secure-password-123',
          account_type: 'buyer',
        }),
      }),
      env: {
        ...mockEnv({ userInserts }),
        RESEND_API_KEY: 'test-key',
        AUTH_EMAIL_FROM: 'Store <hello@example.com>',
      },
    });
    assert.equal(response.status, 201);
    assert.equal(userInserts.length, 1);
    const columns = userInserts[0].sql.match(/INSERT INTO users \(([^)]+)\)/)[1].split(',').map((column) => column.trim());
    const inserted = Object.fromEntries(columns.map((column, index) => [column, userInserts[0].values[index]]));
    assert.equal(inserted.password_hash.split('$')[1], '100000');
    assert.match(inserted.email, /^private\+[0-9a-f-]+@private\.invalid$/);
    assert.match(inserted.email_encrypted, /^pii:v1:/);
    assert.match(inserted.email_hash, /^[A-Za-z0-9_-]+$/);
    assert.notEqual(inserted.email, 'private.member@example.com');
    assert.notEqual(inserted.email_hash, 'private.member@example.com');

    const recovery = await onRequest({
      request: new Request('https://store.example/api/v1/auth/password-reset/request', {
        method: 'POST',
        headers: { Origin: 'https://store.example', 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'PRIVATE.MEMBER@example.com' }),
      }),
      env: {
        ...mockEnv({
          accountByEmail: {
            id: inserted.id,
            email: inserted.email,
            email_encrypted: inserted.email_encrypted,
            email_hash: inserted.email_hash,
            email_verified_at: '2026-10-22T00:00:00Z',
            password_hash: null,
            status: 'active',
          },
        }),
        RESEND_API_KEY: 'test-key',
        AUTH_EMAIL_FROM: 'Store <hello@example.com>',
      },
    });
    assert.equal(recovery.status, 202);
    assert.deepEqual(sentEmails.at(-1).to, ['private.member@example.com']);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('signup rejects a username that is already taken, regardless of case', async () => {
  const calls = [];
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/auth/signup', {
      method: 'POST',
      headers: { Origin: 'https://store.example', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'new@example.com',
        name: 'New User',
        username: 'Taken.Name',
        password: 'a-secure-password-123',
      }),
    }),
    env: mockEnv({ calls, usernamesInUse: ['taken.name'] }),
  });

  const result = await response.json();

  assert.equal(response.status, 409);
  assert.match(result.error.message, /already taken/);
  assert.equal(calls.some((sql) => sql.startsWith('INSERT INTO users')), false);
});

test('signup reports an existing email address before creating a duplicate account', async () => {
  const userInserts = [];
  const env = mockEnv({ accountByEmail: { id: 'existing-user' }, userInserts });
  env.RESEND_API_KEY = 'test-key';
  env.AUTH_EMAIL_FROM = 'Store <hello@example.com>';
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/auth/signup', {
      method: 'POST',
      headers: { Origin: 'https://store.example', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'already.registered@example.com',
        name: 'New Shopper',
        username: 'new.shopper',
        password: 'a-secure-password-123',
        account_type: 'buyer',
      }),
    }),
    env,
  });

  assert.equal(response.status, 409);
  assert.match((await response.json()).error.message, /account already exists for this email address/i);
  assert.equal(userInserts.length, 0);
});

test('Google authentication endpoints are disabled unless explicitly enabled', async () => {
  for (const path of ['/auth/google', '/auth/google/complete-profile']) {
    const response = await onRequest({
      request: new Request(`https://store.example/api/v1${path}`, {
        method: 'POST',
        headers: { Origin: 'https://store.example', 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential: 'unused' }),
      }),
      env: mockEnv(),
    });
    assert.equal(response.status, 410);
    assert.match((await response.json()).error.message, /Google sign-in is currently unavailable/);
  }
});

test('verified Google-only accounts can request a password reset', async () => {
  const originalFetch = globalThis.fetch;
  const sentEmails = [];
  globalThis.fetch = async (url, options) => {
    sentEmails.push({ url, body: JSON.parse(options.body) });
    return new Response(null, { status: 200 });
  };
  try {
    const response = await onRequest({
      request: new Request('https://store.example/api/v1/auth/password-reset/request', {
        method: 'POST',
        headers: { Origin: 'https://store.example', 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'member@example.com' }),
      }),
      env: {
        ...mockEnv({
          accountByEmail: {
            id: 'google-member-id',
            email: 'member@example.com',
            email_verified_at: '2026-10-22T00:00:00Z',
            password_hash: null,
            status: 'active',
          },
        }),
        RESEND_API_KEY: 'test-key',
        AUTH_EMAIL_FROM: 'Store <hello@example.com>',
      },
    });

    assert.equal(response.status, 202);
    assert.equal(sentEmails.length, 1);
    assert.deepEqual(sentEmails[0].body.to, ['member@example.com']);
    assert.match(sentEmails[0].body.subject, /Reset your password/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('profile updates reserve a unique username while allowing the existing username', async () => {
  const auth = authenticatedEnv({ accountType: 'buyer' });
  const session = await sessionCookie('test-session');
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/users/me', {
      method: 'PATCH',
      headers: {
        Origin: 'https://store.example',
        Cookie: session.cookie,
        'X-CSRF-Token': auth.csrfToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username: 'new.handle' }),
    }),
    env: auth.env,
  });
  assert.equal(response.status, 200);
  assert.ok(auth.calls.some((call) => call.sql === 'UPDATE users SET username = ? WHERE id = ?' && call.values[0] === 'new.handle'));
});

test('seller product creation returns a conflict when the per-shop limit is reached', async () => {
  const auth = authenticatedEnv({ accountType: 'seller', productInsertChanges: 0 });
  const session = await sessionCookie('product-limit-session');
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/seller/products', {
      method: 'POST',
      headers: {
        Origin: 'https://store.example',
        Cookie: session.cookie,
        'X-CSRF-Token': auth.csrfToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: 'Local product',
        category_code: 'food',
        price_paise: 25000,
        available_quantity: 2,
        media_type: 'image',
      }),
    }),
    env: auth.env,
  });
  const result = await response.json();
  assert.equal(response.status, 409);
  assert.match(result.error.message, /20-product pilot limit/);
});

test('seller media upload returns a conflict at the shop asset limit', async () => {
  const auth = authenticatedEnv({ accountType: 'seller', sellerMediaCount: 20 });
  auth.env.PRODUCT_MEDIA = { async put() { assert.fail('Storage should not be written at the limit.'); } };
  const session = await sessionCookie('seller-media-limit-session');
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/seller/media', {
      method: 'POST',
      headers: {
        Origin: 'https://store.example',
        Cookie: session.cookie,
        'X-CSRF-Token': auth.csrfToken,
      },
      body: new FormData(),
    }),
    env: auth.env,
  });
  const result = await response.json();
  assert.equal(response.status, 409);
  assert.match(result.error.message, /20-media-file pilot limit/);
});

test('seller gallery is restricted to approved seller accounts', async () => {
  const shopper = authenticatedEnv({ accountType: 'buyer' });
  const shopperSession = await sessionCookie('shop-gallery-shopper-session');
  const denied = await onRequest({
    request: new Request('https://store.example/api/v1/seller/gallery', {
      headers: { Cookie: shopperSession.cookie },
    }),
    env: shopper.env,
  });
  assert.equal(denied.status, 403);

  const seller = authenticatedEnv();
  const sellerSession = await sessionCookie('shop-gallery-seller-session');
  const allowed = await onRequest({
    request: new Request('https://store.example/api/v1/seller/gallery', {
      headers: { Cookie: sellerSession.cookie },
    }),
    env: seller.env,
  });
  assert.equal(allowed.status, 200);
  assert.deepEqual(await allowed.json(), { items: [] });
  assert.equal(seller.calls.some((call) => call.sql.includes('FROM seller_gallery_media')), true);
});

test('seller gallery reorder rejects item IDs outside the owner gallery', async () => {
  const auth = authenticatedEnv();
  const session = await sessionCookie('shop-gallery-reorder-session');
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/seller/gallery/order', {
      method: 'PUT',
      headers: {
        Origin: 'https://store.example',
        Cookie: session.cookie,
        'X-CSRF-Token': auth.csrfToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        media_kind: 'shop_photo',
        product_id: null,
        item_ids: ['00000000-0000-4000-8000-000000000022'],
      }),
    }),
    env: auth.env,
  });
  assert.equal(response.status, 409);
});

test('community photo upload returns a conflict at the account asset limit', async () => {
  const auth = authenticatedEnv({ communityMediaCount: 5 });
  auth.env.COMMUNITY_FEATURES_ENABLED = 'true';
  auth.env.PRODUCT_MEDIA = { async put() { assert.fail('Storage should not be written at the limit.'); } };
  const session = await sessionCookie('community-media-limit-session');
  const upload = new FormData();
  upload.append('file', new Blob([Uint8Array.of(0xff, 0xd8, 0xff)], { type: 'image/jpeg' }), 'photo.jpg');
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/community/media', {
      method: 'POST',
      headers: {
        Origin: 'https://store.example',
        Cookie: session.cookie,
        'X-CSRF-Token': auth.csrfToken,
      },
      body: upload,
    }),
    env: auth.env,
  });
  const result = await response.json();
  assert.equal(response.status, 409);
  assert.match(result.error.message, /5-file community pilot limit for photos/);
});

test('community video uploads validate WebM signatures and persist video metadata', async () => {
  const auth = authenticatedEnv();
  auth.env.COMMUNITY_FEATURES_ENABLED = 'true';
  const stored = [];
  auth.env.PRODUCT_MEDIA = { async put(key, bytes, options) { stored.push({ key, bytes, options }); } };
  const session = await sessionCookie('community-video-upload-session');
  const form = new FormData();
  form.append('file', new Blob([Uint8Array.of(0x1a, 0x45, 0xdf, 0xa3)], { type: 'video/webm' }), 'clip.webm');
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/community/media', {
      method: 'POST',
      headers: {
        Origin: 'https://store.example',
        Cookie: session.cookie,
        'X-CSRF-Token': auth.csrfToken,
      },
      body: form,
    }),
    env: auth.env,
  });
  const result = await response.json();
  assert.equal(response.status, 201);
  assert.equal(result.media_type, 'video');
  assert.equal(stored.length, 1);
  assert.equal(stored[0].options.httpMetadata.contentType, 'video/webm');
  assert.equal(auth.calls.some((call) => call.sql.includes('INSERT INTO community_video_assets')), true);
});

test('verified users can publish a community post with an owned video attachment', async () => {
  const auth = authenticatedEnv({ accountType: 'buyer' });
  auth.env.COMMUNITY_FEATURES_ENABLED = 'true';
  const session = await sessionCookie('community-video-post-session');
  const videoId = '00000000-0000-4000-8000-000000000008';
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/community/posts', {
      method: 'POST',
      headers: {
        Origin: 'https://store.example',
        Cookie: session.cookie,
        'X-CSRF-Token': auth.csrfToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ post_type: 'update', body: '', attachment_video_id: videoId }),
    }),
    env: auth.env,
  });
  const result = await response.json();
  assert.equal(response.status, 201);
  assert.equal(result.attachment_video_id, videoId);
  assert.equal(auth.calls.some((call) => call.sql.includes('attachment_video_id')), true);
});

test('verified users can publish a post with multiple owned photos in order', async () => {
  const firstPhoto = '00000000-0000-4000-8000-000000000031';
  const secondPhoto = '00000000-0000-4000-8000-000000000032';
  const auth = authenticatedEnv({
    accountType: 'buyer',
    communityPhotoAssets: [firstPhoto, secondPhoto],
  });
  auth.env.COMMUNITY_FEATURES_ENABLED = 'true';
  const session = await sessionCookie('community-multi-photo-post-session');
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/community/posts', {
      method: 'POST',
      headers: {
        Origin: 'https://store.example',
        Cookie: session.cookie,
        'X-CSRF-Token': auth.csrfToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        post_type: 'update',
        body: 'A carousel of shop photos',
        photo_ids: [firstPhoto, secondPhoto],
      }),
    }),
    env: auth.env,
  });
  const result = await response.json();
  assert.equal(response.status, 201);
  assert.deepEqual(result.photo_ids, [firstPhoto, secondPhoto]);
  const photoInserts = auth.batchStatements.at(-1)
    .filter((statement) => statement.sql.includes('INSERT INTO community_post_media'));
  assert.equal(photoInserts.length, 2);
  assert.deepEqual(photoInserts.map((statement) => statement.values[2]), [firstPhoto, secondPhoto]);
  assert.deepEqual(photoInserts.map((statement) => statement.values[3]), [0, 1]);
});

test('community post rejects duplicate or unowned photos', async () => {
  const photoId = '00000000-0000-4000-8000-000000000033';
  const auth = authenticatedEnv({ accountType: 'buyer', communityPhotoAssets: [photoId] });
  auth.env.COMMUNITY_FEATURES_ENABLED = 'true';
  const session = await sessionCookie('community-duplicate-photo-session');
  const request = (photoIds) => new Request('https://store.example/api/v1/community/posts', {
    method: 'POST',
    headers: {
      Origin: 'https://store.example',
      Cookie: session.cookie,
      'X-CSRF-Token': auth.csrfToken,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ post_type: 'update', body: 'Photos', photo_ids: photoIds }),
  });
  const duplicate = await onRequest({ request: request([photoId, photoId]), env: auth.env });
  assert.equal(duplicate.status, 422);
  const unowned = await onRequest({ request: request(['00000000-0000-4000-8000-000000000034']), env: auth.env });
  assert.equal(unowned.status, 422);
});

test('admin grants fail when the configured administrator cap is reached', async () => {
  const auth = authenticatedEnv({ superadmin: true, adminGrantChanges: 0 });
  auth.env.ADMIN_ROLE_LIMIT = '1';
  const session = await sessionCookie('admin-role-limit-session');
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/admin/users/00000000-0000-4000-8000-000000000002/admin', {
      method: 'POST',
      headers: {
        Origin: 'https://store.example',
        Cookie: session.cookie,
        'X-CSRF-Token': auth.csrfToken,
      },
    }),
    env: auth.env,
  });
  const result = await response.json();
  assert.equal(response.status, 409);
  assert.match(result.error.message, /1-administrator limit/);
});

test('product listing maps D1 rows into the public API shape', async () => {
  const calls = [];
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/products'),
    env: mockEnv({ calls }),
  });
  const result = await response.json();

  assert.equal(response.status, 200);
  assert.equal(result.items.length, 1);
  assert.equal(result.items[0].name, 'Filter coffee');
  assert.equal(result.items[0].seller.display_name, 'Local Maker');
  assert.equal(result.items[0].variant.price_paise, 25000);
  assert.equal(result.items[0].like_count, 0);
  assert.equal(calls.some((sql) => sql.includes('product_likes')), false);
  assert.doesNotMatch(calls.find((sql) => sql.includes('FROM products p')), /available_quantity,\s*FROM/);
  assert.equal(result.next_cursor, null);
});

test('public product media combines the listing, gallery photos, and tagged post media', async () => {
  const productId = '00000000-0000-4000-8000-000000000041';
  const calls = [];
  const env = mockEnv({
    calls,
    productMediaProduct: {
      id: productId,
      seller_id: 'seller-id',
      name: 'Filter coffee',
      media_url: '/listing-photo.jpg',
      media_type: 'image',
    },
    productGalleryRows: [{
      id: 'gallery-photo',
      caption: 'Product detail',
      alt_text: 'Coffee packet',
      media_asset_id: 'seller-photo-id',
    }],
    productPostRows: [{
      id: 'tagged-post',
      body: 'A closer look',
      attachment_media_id: 'attached-photo-id',
      attachment_video_id: 'attached-video-id',
    }],
    productPostPhotoRows: [{
      post_id: 'tagged-post',
      media_asset_id: 'post-gallery-photo-id',
      sort_order: 0,
    }],
  });
  const response = await onRequest({
    request: new Request(`https://store.example/api/v1/products/${productId}/media`),
    env,
  });
  const result = await response.json();

  assert.equal(response.status, 200);
  assert.deepEqual(result.items.map((item) => item.media_url), [
    '/listing-photo.jpg',
    '/api/v1/media/seller-photo-id',
    '/api/v1/community-media/attached-video-id',
    '/api/v1/community-media/attached-photo-id',
    '/api/v1/community-media/post-gallery-photo-id',
  ]);
  assert.deepEqual(result.items.map((item) => item.media_type), [
    'image', 'image', 'video', 'image', 'image',
  ]);
  assert.ok(calls.some((sql) => sql.includes("tagged_post.status = 'published'")));
});

test('seller videos support bounded HTTP byte-range playback', async () => {
  const env = mockEnv();
  const bytes = Uint8Array.of(0, 1, 2);
  const reads = [];
  env.PRODUCT_MEDIA = {
    async get(key, options) {
      reads.push({ key, options });
      const offset = options?.range.offset ?? 0;
      const length = options?.range.length ?? bytes.length;
      return { body: new Response(bytes.slice(offset, offset + length)).body };
    },
  };
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/media/00000000-0000-4000-8000-000000000001', {
      headers: { Range: 'bytes=1-2' },
    }),
    env,
  });
  assert.equal(response.status, 206);
  assert.equal(response.headers.get('content-range'), 'bytes 1-2/3');
  assert.equal(response.headers.get('content-length'), '2');
  assert.deepEqual([...new Uint8Array(await response.arrayBuffer())], [1, 2]);
  assert.deepEqual(reads[0].options, { range: { offset: 1, length: 2 } });
});

test('product listing includes engagement counts only when community is enabled', async () => {
  const calls = [];
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/products'),
    env: mockEnv({ communityFeaturesEnabled: true, calls }),
  });
  const result = await response.json();

  assert.equal(response.status, 200);
  assert.equal(calls.some((sql) => sql.includes('product_likes')), true);
  assert.equal(result.items[0].like_count, 0);
});

test('order creation is unavailable when checkout is disabled', async () => {
  const env = mockEnv();
  env.DISABLE_CHECKOUT = 'true';
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/orders', {
      method: 'POST',
      headers: { Origin: 'https://store.example', 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    }),
    env,
  });

  assert.equal(response.status, 503);
  assert.match((await response.json()).error.message, /checkout is temporarily unavailable/i);
});

test('order creation is disabled when the checkout setting is missing', async () => {
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/orders', {
      method: 'POST',
      headers: { Origin: 'https://store.example', 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    }),
    env: mockEnv(),
  });

  assert.equal(response.status, 503);
  assert.match((await response.json()).error.message, /checkout is temporarily unavailable/i);
});

test('order creation can be explicitly enabled with DISABLE_CHECKOUT=false', async () => {
  const env = mockEnv();
  env.DISABLE_CHECKOUT = 'false';
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/orders', {
      method: 'POST',
      headers: { Origin: 'https://store.example', 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    }),
    env,
  });

  assert.equal(response.status, 401);
});

test('order creation rejects UPI and permits only COD for the v1 release', async () => {
  const auth = authenticatedEnv({ accountType: 'buyer' });
  auth.env.DISABLE_CHECKOUT = 'false';
  const session = await sessionCookie('cod-only-session');
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/orders', {
      method: 'POST',
      headers: {
        Origin: 'https://store.example',
        Cookie: session.cookie,
        'X-CSRF-Token': auth.csrfToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        address: { name: 'Test Buyer', phone: '9876543210', line: '12 Market Road', district: 'Chennai', postal_code: '600001' },
        items: [{ product_id: 'product-id', quantity: 1 }],
        payment_method: 'upi_on_delivery',
        delivery_confirmed: true,
      }),
    }),
    env: auth.env,
  });

  assert.equal(response.status, 422);
  assert.match((await response.json()).error.message, /cash on delivery is the only payment method/i);
});

test('COD order creation encrypts delivery details and notifies seller members', async () => {
  const auth = authenticatedEnv({ accountType: 'buyer', sellerNotificationUsers: ['seller-owner-id'] });
  auth.env.DISABLE_CHECKOUT = 'false';
  const session = await sessionCookie('encrypted-order-session');
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/orders', {
      method: 'POST',
      headers: {
        Origin: 'https://store.example',
        Cookie: session.cookie,
        'X-CSRF-Token': auth.csrfToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        address: { name: 'Private Buyer', phone: '9876543210', line: '12 Private Road', district: 'Chennai', postal_code: '600001' },
        items: [{ product_id: 'product-id', quantity: 1 }],
        payment_method: 'cash_on_delivery',
        delivery_confirmed: true,
      }),
    }),
    env: auth.env,
  });

  assert.equal(response.status, 201);
  const orderInsert = auth.batchStatements[0].find((statement) => statement.sql.includes('INSERT INTO orders'));
  assert.ok(orderInsert.values.some((value) => typeof value === 'string' && value.startsWith('pii:v1:')));
  assert.equal(orderInsert.values.includes('Private Buyer'), false);
  assert.equal(orderInsert.values.includes('9876543210'), false);
  assert.ok(auth.batchStatements[0].some((statement) => statement.sql.includes('INSERT INTO user_notifications')
    && statement.values.includes('seller-owner-id')));
  assert.ok(auth.batchStatements[0].some((statement) => statement.values.includes('order_placed')
    && statement.values.includes(auth.userId)));
});

test('seller delivery updates record in-transit events and notify the shopper', async () => {
  const auth = authenticatedEnv();
  const session = await sessionCookie('seller-order-status-session');
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/seller/orders/00000000-0000-4000-8000-000000000099/status', {
      method: 'PATCH',
      headers: {
        Origin: 'https://store.example',
        Cookie: session.cookie,
        'X-CSRF-Token': auth.csrfToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status: 'in_transit' }),
    }),
    env: auth.env,
  });

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { id: '00000000-0000-4000-8000-000000000099', status: 'in_transit' });
  const statements = auth.batchStatements[0];
  assert.match(statements[0].sql, /status = \?/);
  assert.equal(statements[0].values[0], 'shipped');
  assert.ok(statements.some((statement) => statement.sql.includes('order_status_events') && statement.values.includes('in_transit')));
  assert.ok(statements.some((statement) => statement.sql.includes('user_notifications') && statement.values.includes('order_in_transit')));
});

test('seller acceptance, packing, and delivery transitions notify the shopper', async () => {
  for (const [status, notificationType] of [
    ['accepted', 'order_accepted'],
    ['packed', 'order_packed'],
    ['delivered', 'order_delivered'],
  ]) {
    const auth = authenticatedEnv();
    const session = await sessionCookie(`seller-order-${status}-session`);
    const response = await onRequest({
      request: new Request('https://store.example/api/v1/seller/orders/00000000-0000-4000-8000-000000000099/status', {
        method: 'PATCH',
        headers: {
          Origin: 'https://store.example',
          Cookie: session.cookie,
          'X-CSRF-Token': auth.csrfToken,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      }),
      env: auth.env,
    });

    assert.equal(response.status, 200, status);
    assert.ok(auth.batchStatements[0].some((statement) => statement.values.includes(notificationType)), status);
  }
});

test('community reports notify admins and hide a post after more than ten reports', async () => {
  const auth = authenticatedEnv({ accountType: 'buyer' });
  auth.env.COMMUNITY_FEATURES_ENABLED = 'true';
  const session = await sessionCookie('community-report-threshold-session');
  const postId = '00000000-0000-4000-8000-000000000099';
  const response = await onRequest({
    request: new Request(`https://store.example/api/v1/community/posts/${postId}/report`, {
      method: 'POST',
      headers: {
        Origin: 'https://store.example',
        Cookie: session.cookie,
        'X-CSRF-Token': auth.csrfToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ reason: 'spam', details: 'Repeated spam links.' }),
    }),
    env: auth.env,
  });

  assert.equal(response.status, 201);
  assert.deepEqual(await response.json(), { reported: true, auto_hidden: true });
  const statements = auth.batchStatements[0];
  assert.ok(statements.some((statement) => statement.sql.includes('community_post_reports') && statement.sql.includes('INSERT OR IGNORE')));
  assert.ok(statements.some((statement) => statement.sql.includes("COUNT(*) FROM community_post_reports") && statement.sql.includes('> 10')));
  assert.ok(statements.some((statement) => statement.sql.includes("u.account_type = 'admin'") &&
    statement.sql.includes("ur.role_code IN ('admin', 'superadmin')") && statement.sql.includes('community_report_received')));
  assert.ok(statements.some((statement) => statement.sql.includes('community_post_auto_hidden')));
});

test('duplicate community reports do not create extra notifications', async () => {
  const auth = authenticatedEnv({ accountType: 'buyer', reportInsertChanges: 0 });
  auth.env.COMMUNITY_FEATURES_ENABLED = 'true';
  const session = await sessionCookie('community-report-duplicate-session');
  const postId = '00000000-0000-4000-8000-000000000099';
  const response = await onRequest({
    request: new Request(`https://store.example/api/v1/community/posts/${postId}/report`, {
      method: 'POST',
      headers: {
        Origin: 'https://store.example',
        Cookie: session.cookie,
        'X-CSRF-Token': auth.csrfToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ reason: 'spam' }),
    }),
    env: auth.env,
  });

  assert.equal(response.status, 409);
  assert.ok(auth.batchStatements[0].some((statement) => statement.sql.includes("u.account_type = 'admin'")));
});

test('admin report approval hides the post, resolves all reports, and notifies its author and reporters', async () => {
  const auth = authenticatedEnv({ accountType: 'admin' });
  auth.env.COMMUNITY_FEATURES_ENABLED = 'true';
  const session = await sessionCookie('admin-community-moderation-session');
  const postId = '00000000-0000-4000-8000-000000000099';
  const reportId = '00000000-0000-4000-8000-000000000098';
  const response = await onRequest({
    request: new Request(`https://store.example/api/v1/admin/community/posts/${postId}`, {
      method: 'PATCH',
      headers: {
        Origin: 'https://store.example',
        Cookie: session.cookie,
        'X-CSRF-Token': auth.csrfToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ decision: 'hide', report_id: reportId }),
    }),
    env: auth.env,
  });

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { id: postId, status: 'hidden' });
  const statements = auth.batchStatements[0];
  assert.ok(statements[0].sql.includes("SET status = 'hidden'"));
  assert.ok(statements[1].sql.includes("SET status = 'resolved'") && statements[1].sql.includes('WHERE post_id = ?'));
  assert.ok(statements.some((statement) => statement.sql.includes('community_post_hidden')));
  assert.ok(statements.some((statement) => statement.sql.includes('community_report_resolved')));
});

test('active seller delivery settings accept 30+ only at the 30 km slider maximum', async () => {
  const auth = authenticatedEnv();
  const session = await sessionCookie('seller-delivery-session');
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/seller/delivery', {
      method: 'PATCH',
      headers: {
        Origin: 'https://store.example',
        Cookie: session.cookie,
        'X-CSRF-Token': auth.csrfToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ delivery_radius_km: 29, delivery_over_30: true }),
    }),
    env: auth.env,
  });

  assert.equal(response.status, 422);
  assert.match((await response.json()).error.message, /0 to 30 km, or select 30\+/i);
  assert.equal(auth.calls.some((call) => call.sql.includes('UPDATE sellers SET delivery_radius_km')), false);
});

test('active sellers can enable shopper messages without setting up a chat key', async () => {
  const auth = authenticatedEnv();
  const session = await sessionCookie('seller-contact-enabled');
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/seller/contact', {
      method: 'PATCH',
      headers: {
        Origin: 'https://store.example',
        Cookie: session.cookie,
        'X-CSRF-Token': auth.csrfToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ contact_enabled: true }),
    }),
    env: auth.env,
  });

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { contact_enabled: true });
  assert.equal(auth.calls.some((call) => call.sql.includes('UPDATE sellers SET contact_enabled')), true);
  assert.equal(auth.calls.some((call) => call.sql.includes('user_chat_keys')), false);
});

test('community endpoints remain unavailable until the pilot feature flag is enabled', async () => {
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/community/feed'),
    env: mockEnv(),
  });
  assert.equal(response.status, 404);
  assert.match((await response.json()).error.message, /not available yet/i);
});

test('community block-management endpoints remain unavailable until the pilot is enabled', async () => {
  const blockResponse = await onRequest({
    request: new Request('https://store.example/api/v1/users/00000000-0000-4000-8000-000000000002/block', {
      method: 'POST',
    }),
    env: mockEnv(),
  });
  const listResponse = await onRequest({
    request: new Request('https://store.example/api/v1/users/me/blocks'),
    env: mockEnv(),
  });
  assert.equal(blockResponse.status, 404);
  assert.match((await blockResponse.json()).error.message, /not available yet/i);
  assert.equal(listResponse.status, 404);
});

test('shopper follows are unavailable until community features are enabled', async () => {
  const auth = authenticatedEnv({ accountType: 'buyer' });
  const { cookie } = await sessionCookie('community-follow-disabled');
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/community/users/00000000-0000-4000-8000-000000000002/follow', {
      method: 'POST',
      headers: { Origin: 'https://store.example', Cookie: cookie, 'X-CSRF-Token': auth.csrfToken },
    }),
    env: auth.env,
  });

  assert.equal(response.status, 404);
  assert.match((await response.json()).error.message, /not available yet/i);
});

test('community feed is public when enabled', async () => {
  const calls = [];
  const env = mockEnv({ calls });
  env.COMMUNITY_FEATURES_ENABLED = 'true';
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/community/feed?innovate_only=true'),
    env,
  });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { items: [] });
  assert.equal(calls.some((sql) => sql.includes('innovate_seller.user_id = p.author_user_id') &&
    sql.includes('u.account_type = \'buyer\'') && sql.includes('innovate_admin.role_code')), true);
});

test('public community profiles include author identity for owner-only UI checks', async () => {
  const authorId = '00000000-0000-4000-8000-000000000051';
  const postId = '00000000-0000-4000-8000-000000000052';
  const env = mockEnv({
    communityFeaturesEnabled: true,
    publicCommunityUser: {
      id: authorId,
      username: 'local-maker',
      display_name: 'Local Maker',
      account_type: 'buyer',
      bio: '',
      innovate_score: 0,
      district: 'Chennai',
      follower_count: 0,
      viewer_follows: 0,
      seller_slug: null,
      seller_score: 0,
      is_superadmin: 0,
      is_admin: 0,
    },
    publicCommunityPosts: [{
      id: postId,
      author_id: authorId,
      post_type: 'idea',
      body: 'A public contribution',
      created_at: '2026-10-27T00:00:00Z',
      attachment_media_id: null,
      attachment_video_id: null,
      product_id: null,
      product_name: null,
      product_media_url: null,
      like_count: 0,
      repost_count: 0,
    }],
  });
  const response = await onRequest({
    request: new Request(`https://store.example/api/v1/community/users/${authorId}`),
    env,
  });
  const result = await response.json();

  assert.equal(response.status, 200);
  assert.equal(result.posts[0].author_id, authorId);
});

test('featured sellers are publicly discoverable with district validation', async () => {
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/discovery/featured-sellers?district=all'),
    env: mockEnv(),
  });
  assert.equal(response.status, 200);
  assert.deepEqual((await response.json()).items, []);
});

test('seller discovery searches active local shops even when they have no products', async () => {
  const env = mockEnv({
    discoverySellerRows: [{
      id: 'seller-id',
      slug: 'local-maker',
      display_name: 'Local Maker',
      bio: null,
      avatar_media_id: null,
      district: 'Chennai',
      owner_name: 'Maker Owner',
      owner_username: 'maker',
      business_description: 'Handwoven home goods',
      follower_count: 4,
      product_count: 0,
      viewer_follows: 0,
      created_at: '2025-01-01T00:00:00Z',
    }],
  });
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/discovery/sellers?district=Chennai&q=maker'),
    env,
  });

  assert.equal(response.status, 200);
  assert.deepEqual((await response.json()).items, [{
    id: 'seller-id',
    slug: 'local-maker',
    display_name: 'Local Maker',
    bio: null,
    avatar_media_id: null,
    district: 'Chennai',
    owner_name: 'Maker Owner',
    owner_username: 'maker',
    business_description: 'Handwoven home goods',
    follower_count: 4,
    product_count: 0,
    viewer_follows: false,
    created_at: '2025-01-01T00:00:00Z',
    avatar_url: null,
    description: 'Handwoven home goods',
  }]);
  assert.equal(env.calls.some((sql) => sql.includes('s.status = \'active\'') &&
    sql.includes('owner.username LIKE ?') && sql.includes('LIMIT ?')), true);
});

test('shopper follow toggles require a signed-in account and persist a community follow', async () => {
  const auth = authenticatedEnv({ accountType: 'buyer' });
  auth.env.COMMUNITY_FEATURES_ENABLED = 'true';
  const { cookie } = await sessionCookie('community-shopper-follow');
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/community/users/00000000-0000-4000-8000-000000000002/follow', {
      method: 'POST',
      headers: { Origin: 'https://store.example', Cookie: cookie, 'X-CSRF-Token': auth.csrfToken },
    }),
    env: auth.env,
  });

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { following: true, changed: true });
  assert.equal(auth.calls.some((call) => call.sql.includes('INSERT OR IGNORE INTO community_user_follows')), true);
});

test('community leaderboards provide active seller and shopper follow state', async () => {
  const auth = authenticatedEnv({ accountType: 'buyer' });
  auth.env.COMMUNITY_FEATURES_ENABLED = 'true';
  const { cookie } = await sessionCookie('community-leaderboards');
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/community/leaderboards?district=all', {
      headers: { Cookie: cookie },
    }),
    env: auth.env,
  });
  const result = await response.json();

  assert.equal(response.status, 200);
  assert.deepEqual(result.sellers, []);
  assert.deepEqual(result.shoppers, []);
  assert.equal(auth.calls.some((call) => call.sql.includes('owner_user_id')), true);
  assert.equal(auth.calls.some((call) => call.sql.includes('community_user_follows')), true);
});

test('API responses include security headers', async () => {
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/health/live'),
    env: {},
  });

  assert.equal(response.status, 200);
  assert.equal(response.headers.get('referrer-policy'), 'strict-origin-when-cross-origin');
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(response.headers.get('x-frame-options'), 'DENY');
  assert.equal(response.headers.get('strict-transport-security'), 'max-age=31536000');
});

test('buyers can read and send messages in an existing seller chat without following the seller', async () => {
  const getAuth = authenticatedEnv({ accountType: 'buyer', followsSeller: false });
  const getSession = await sessionCookie('unfollowed-chat-read');
  const getResponse = await onRequest({
    request: new Request('https://store.example/api/v1/conversations/00000000-0000-4000-8000-000000000002/messages', {
      headers: { Cookie: getSession.cookie },
    }),
    env: getAuth.env,
  });
  assert.equal(getResponse.status, 200);

  const postAuth = authenticatedEnv({ accountType: 'buyer', followsSeller: false });
  const postSession = await sessionCookie('unfollowed-chat-send');
  const postResponse = await onRequest({
    request: new Request('https://store.example/api/v1/conversations/00000000-0000-4000-8000-000000000002/messages', {
      method: 'POST',
      headers: {
        Origin: 'https://store.example',
        Cookie: postSession.cookie,
        'X-CSRF-Token': postAuth.csrfToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ message_text: 'Is this available for delivery in Chennai?' }),
    }),
    env: postAuth.env,
  });
  assert.equal(postResponse.status, 201);
  const insert = postAuth.calls.find((call) => call.sql.includes('INSERT INTO chat_messages'));
  assert.match(insert.sql, /message_text/);
  assert.doesNotMatch(insert.sql, /ciphertext/);
  assert.equal(insert.values[3], 'Is this available for delivery in Chennai?');
});

test('chat history returns readable text without exposing legacy ciphertext or key data', async () => {
  const auth = authenticatedEnv({
    accountType: 'buyer',
    chatMessages: [
      { id: 'plain-message', sender_id: 'buyer-id', message_text: 'Hello', created_at: '2026-10-24T00:00:00Z', legacy_encrypted: 0 },
      { id: 'legacy-message', sender_id: 'seller-id', message_text: null, created_at: '2026-10-23T00:00:00Z', legacy_encrypted: 1 },
    ],
  });
  const session = await sessionCookie('chat-history-data');
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/conversations/00000000-0000-4000-8000-000000000002/messages', {
      headers: { Cookie: session.cookie },
    }),
    env: auth.env,
  });

  const result = await response.json();
  assert.equal(response.status, 200);
  assert.equal(result.items[0].message_text, 'Hello');
  assert.equal(result.items[1].legacy_encrypted, 1);
  assert.equal(JSON.stringify(result).includes('ciphertext'), false);
  assert.equal(auth.calls.some((call) => call.sql.includes('user_chat_keys')), false);
});

test('server-stored chat rejects empty, oversized, and legacy encrypted message payloads', async () => {
  const session = await sessionCookie('invalid-server-chat-message');
  for (const body of [
    { message_text: '   ' },
    { message_text: 'x'.repeat(2001) },
    { ciphertext: 'Y'.repeat(24), nonce: 'N'.repeat(16), salt: 'S'.repeat(22) },
  ]) {
    const auth = authenticatedEnv({ accountType: 'buyer' });
    const response = await onRequest({
      request: new Request('https://store.example/api/v1/conversations/00000000-0000-4000-8000-000000000002/messages', {
        method: 'POST',
        headers: {
          Origin: 'https://store.example',
          Cookie: session.cookie,
          'X-CSRF-Token': auth.csrfToken,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      }),
      env: auth.env,
    });
    assert.equal(response.status, 422);
  }
});

test('buyers can start a seller chat without following the approved seller', async () => {
  const auth = authenticatedEnv({ accountType: 'buyer' });
  const { cookie } = await sessionCookie('follow-gated-chat');
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/conversations', {
      method: 'POST',
      headers: {
        Origin: 'https://store.example',
        Cookie: cookie,
        'X-CSRF-Token': auth.csrfToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ seller_id: '00000000-0000-4000-8000-000000000002' }),
    }),
    env: auth.env,
  });
  assert.equal(response.status, 200);
  const result = await response.json();
  assert.equal('peer_public_key_jwk' in result, false);
  assert.equal(auth.calls.some((call) => call.sql.includes('user_chat_keys')), false);
});

test('buyers cannot start a seller chat when shopper messages are disabled', async () => {
  const auth = authenticatedEnv({ accountType: 'buyer', sellerContactEnabled: false });
  const { cookie } = await sessionCookie('disabled-shopper-chat');
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/conversations', {
      method: 'POST',
      headers: {
        Origin: 'https://store.example',
        Cookie: cookie,
        'X-CSRF-Token': auth.csrfToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ seller_id: '00000000-0000-4000-8000-000000000002' }),
    }),
    env: auth.env,
  });
  assert.equal(response.status, 403);
  assert.match((await response.json()).error.message, /not enabled shopper messages/i);
});

test('sellers cannot send messages in an existing chat after disabling shopper messages', async () => {
  const auth = authenticatedEnv({ accountType: 'seller', sellerContactEnabled: false });
  const session = await sessionCookie('disabled-existing-chat');
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/conversations/00000000-0000-4000-8000-000000000002/messages', {
      method: 'POST',
      headers: {
        Origin: 'https://store.example',
        Cookie: session.cookie,
        'X-CSRF-Token': auth.csrfToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ message_text: 'Please contact me about this order.' }),
    }),
    env: auth.env,
  });

  assert.equal(response.status, 403);
  assert.match((await response.json()).error.message, /disabled shopper messages/i);
});

test('buyers who follow an approved seller can start a conversation', async () => {
  const auth = authenticatedEnv({ accountType: 'buyer', followsSeller: true });
  const { cookie } = await sessionCookie('followed-seller-chat');
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/conversations', {
      method: 'POST',
      headers: {
        Origin: 'https://store.example',
        Cookie: cookie,
        'X-CSRF-Token': auth.csrfToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ seller_id: '00000000-0000-4000-8000-000000000002' }),
    }),
    env: auth.env,
  });
  assert.equal(response.status, 200);
  const result = await response.json();
  assert.equal(result.id, 'conversation-id');
  assert.equal('peer_public_key_jwk' in result, false);
  assert.equal(auth.calls.some((call) => call.sql.includes('user_chat_keys')), false);
});

test('approved sellers can upload supported product photos to R2', async () => {
  const auth = authenticatedEnv();
  const storedObjects = [];
  auth.env.PRODUCT_MEDIA = {
    async put(key, value, options) {
      storedObjects.push({ key, value, options });
    },
  };
  const session = await sessionCookie('media-upload-session');
  const form = new FormData();
  form.append('file', new Blob([Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])], { type: 'image/png' }), 'product.png');
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/seller/media', {
      method: 'POST',
      headers: { Origin: 'https://store.example', Cookie: session.cookie, 'X-CSRF-Token': auth.csrfToken },
      body: form,
    }),
    env: auth.env,
  });

  const result = await response.json();
  assert.equal(response.status, 201);
  assert.equal(result.media_type, 'image');
  assert.match(result.media_url, /^\/api\/v1\/media\/[0-9a-f-]{36}$/i);
  assert.equal(storedObjects.length, 1);
  assert.equal(storedObjects[0].options.httpMetadata.contentType, 'image/png');
});

test('seller media uploads fail clearly when storage is not configured', async () => {
  const auth = authenticatedEnv();
  const session = await sessionCookie('media-unavailable-session');
  const form = new FormData();
  form.append('file', new Blob([Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])], { type: 'image/png' }), 'product.png');
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/seller/media', {
      method: 'POST',
      headers: { Origin: 'https://store.example', Cookie: session.cookie, 'X-CSRF-Token': auth.csrfToken },
      body: form,
    }),
    env: auth.env,
  });

  assert.equal(response.status, 503);
  assert.match((await response.json()).error.message, /media storage is not configured/i);
});

test('seller media upload rejects pending sellers', async () => {
  const auth = authenticatedEnv({ sellerStatus: 'pending' });
  auth.env.PRODUCT_MEDIA = { async put() { assert.fail('Pending seller media must not be stored.'); } };
  const session = await sessionCookie('pending-media-session');
  const form = new FormData();
  form.append('file', new Blob([Uint8Array.from([0xff, 0xd8, 0xff])], { type: 'image/jpeg' }), 'product.jpg');
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/seller/media', {
      method: 'POST',
      headers: { Origin: 'https://store.example', Cookie: session.cookie, 'X-CSRF-Token': auth.csrfToken },
      body: form,
    }),
    env: auth.env,
  });

  assert.equal(response.status, 403);
});

test('public product media is served from R2 with its stored content type', async () => {
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/media/00000000-0000-4000-8000-000000000001'),
    env: {
      ...mockEnv(),
      PRODUCT_MEDIA: {
        async get(key) {
          assert.equal(key, 'seller-id/media-id.png');
          return { body: new Blob(['png']).stream() };
        },
      },
    },
  });

  assert.equal(response.status, 200);
  assert.equal(response.headers.get('content-type'), 'image/png');
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(await response.text(), 'png');
});

test('public media reads fail clearly when storage is not configured', async () => {
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/media/00000000-0000-4000-8000-000000000001'),
    env: mockEnv(),
  });

  assert.equal(response.status, 503);
  assert.match((await response.json()).error.message, /media storage is not configured/i);
});

test('account avatar reads require an authenticated session', async () => {
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/users/me/avatar'),
    env: mockEnv(),
  });

  assert.equal(response.status, 401);
});

test('approved sellers can upload a private account avatar to R2', async () => {
  const auth = authenticatedEnv({ accountType: 'seller' });
  const objects = [];
  auth.env.PRODUCT_MEDIA = {
    async put(key, bytes) { objects.push({ key, bytes }); },
    async delete() {},
  };
  const png = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0, 0, 0, 0, 0]);
  const form = new FormData();
  form.append('file', new Blob([png], { type: 'image/png' }), 'profile.png');
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/users/me/avatar', {
      method: 'POST',
      headers: { Origin: 'https://store.example', Cookie: 'mle_session=session-token', 'X-CSRF-Token': auth.csrfToken },
      body: form,
    }),
    env: auth.env,
  });
  const result = await response.json();

  assert.equal(response.status, 201);
  assert.equal(result.media_url, '/api/v1/users/me/avatar');
  assert.equal(objects.length, 1);
  assert.match(objects[0].key, /^profiles\/00000000-0000-4000-8000-000000000001\/.+\.png$/);
  assert.equal(auth.calls.some((call) => call.sql.includes('INSERT INTO profile_media_assets')), true);
});

test('store avatars are served only for approved shops', async () => {
  let reads = 0;
  const env = mockEnv();
  env.PRODUCT_MEDIA = {
    async get() { reads++; return { body: new Uint8Array([1, 2, 3]) }; },
  };
  const originalPrepare = env.DB.prepare.bind(env.DB);
  env.DB.prepare = (sql) => {
    const statement = originalPrepare(sql);
    if (sql.includes('FROM profile_media_assets p') && sql.includes("s.status = 'active'")) {
      return { bind() { return this; }, async first() { return { storage_key: 'profiles/store.png', content_type: 'image/png' }; } };
    }
    return statement;
  };
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/store-media/00000000-0000-4000-8000-000000000002'),
    env,
  });

  assert.equal(response.status, 200);
  assert.equal(response.headers.get('content-type'), 'image/png');
  assert.equal(reads, 1);
});

test('pending shop avatars are not publicly served', async () => {
  let reads = 0;
  const env = mockEnv();
  env.PRODUCT_MEDIA = { async get() { reads++; return null; } };
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/store-media/00000000-0000-4000-8000-000000000003'),
    env,
  });

  assert.equal(response.status, 404);
  assert.equal(reads, 0);
});

test('production signup refuses the 51st account atomically', async () => {
  const env = mockEnv({ signupInsertChanges: 0 });
  env.SIGNUP_USER_LIMIT = '50';
  env.RESEND_API_KEY = 'test-key';
  env.AUTH_EMAIL_FROM = 'Store <hello@example.com>';
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/auth/signup', {
      method: 'POST',
      headers: { Origin: 'https://store.example', 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'new@example.com', name: 'New User', username: 'new.user', password: 'a-secure-password-123' }),
    }),
    env,
  });
  const result = await response.json();

  assert.equal(response.status, 409);
  assert.match(result.error.message, /50-account limit/);
});

test('phone signup does not send verification after the pilot reaches 50 accounts', async () => {
  const env = mockEnv({ accountCount: 50 });
  env.SIGNUP_USER_LIMIT = '50';
  env.TWILIO_API_KEY_SID = 'test-sid';
  env.TWILIO_API_KEY_SECRET = 'test-secret';
  env.TWILIO_VERIFY_SERVICE_SID = 'test-service';
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/auth/phone/signup/request', {
      method: 'POST',
      headers: { Origin: 'https://store.example', 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: '9876543210', name: 'New User', username: 'new.user', account_type: 'buyer' }),
    }),
    env,
  });

  assert.equal(response.status, 409);
  assert.equal(await response.text().then((text) => text.includes('50-account limit')), true);
});

test('pending sellers can submit a business application for review', async () => {
  const auth = authenticatedEnv({ sellerStatus: 'pending' });
  const session = await sessionCookie('seller-application-session');
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/seller/application', {
      method: 'PUT',
      headers: {
        Origin: 'https://store.example',
        Cookie: session.cookie,
        'X-CSRF-Token': auth.csrfToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        business_name: 'Test Shop',
        seller_type: 'individual',
        contact_phone: '9876543210',
        business_address: '12 Market Road, Chennai',
        district: 'Chennai',
        product_categories: ['food', 'home'],
        business_description: 'Small-batch products made in Chennai.',
        delivery_radius_km: 12,
        delivery_over_30: false,
        policy_accepted: true,
      }),
    }),
    env: auth.env,
  });

  assert.equal(response.status, 201);
  assert.equal((await response.json()).status, 'submitted');
  assert.ok(auth.calls.some((call) => call.sql.includes('INSERT INTO seller_applications')));
});

test('authenticated shoppers can complete required account onboarding', async () => {
  const auth = authenticatedEnv({ accountType: 'buyer' });
  const session = await sessionCookie('account-onboarding-session');
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/users/me/onboarding', {
      method: 'POST',
      headers: {
        Origin: 'https://store.example',
        Cookie: session.cookie,
        'X-CSRF-Token': auth.csrfToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        display_name: 'Local Shopper',
        username: 'local.shopper',
        location: 'Chennai',
        bio: 'Finding local favorites.',
      }),
    }),
    env: auth.env,
  });

  assert.equal(response.status, 200);
  assert.equal((await response.json()).user.profile_setup_complete, true);
  assert.ok(auth.calls.some((call) => call.sql.includes('UPDATE users SET profile_setup_completed_at')));
  assert.ok(auth.calls.some((call) => call.sql.includes('UPDATE users SET display_name = ?, bio = ?, shopping_district_id = ?')));
});

test('seller account setup creates its seller profile before showing the application', async () => {
  const auth = authenticatedEnv({ accountType: 'seller', sellerMembershipExists: false });
  const session = await sessionCookie('seller-account-onboarding-session');
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/users/me/onboarding', {
      method: 'POST',
      headers: {
        Origin: 'https://store.example',
        Cookie: session.cookie,
        'X-CSRF-Token': auth.csrfToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        display_name: 'Local Maker',
        username: 'local.maker',
        location: 'Chennai',
        store_name: 'Local Maker Shop',
      }),
    }),
    env: auth.env,
  });

  assert.equal(response.status, 200);
  assert.ok(auth.batchStatements.some((statements) => statements.some((statement) => statement.sql.includes('INSERT INTO sellers'))));
});

test('seller onboarding applies the shop name selected after Google authentication', async () => {
  const auth = authenticatedEnv({ accountType: 'seller', sellerMembershipExists: true });
  const session = await sessionCookie('google-seller-onboarding-session');
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/users/me/onboarding', {
      method: 'POST',
      headers: {
        Origin: 'https://store.example',
        Cookie: session.cookie,
        'X-CSRF-Token': auth.csrfToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        display_name: 'Local Maker',
        username: 'local.maker',
        location: 'Chennai',
        store_name: 'Chosen Shop Name',
      }),
    }),
    env: auth.env,
  });

  assert.equal(response.status, 200);
  const updateShop = auth.calls.find((call) => call.sql.includes('UPDATE sellers SET display_name = ?, home_district_id = ?'));
  assert.deepEqual(updateShop?.values, ['Chosen Shop Name', 3, auth.sellerId]);
});

test('authenticated shoppers can start a seller application without duplicate seller membership', async () => {
  const auth = authenticatedEnv({ accountType: 'buyer' });
  const session = await sessionCookie('shopper-seller-upgrade-session');
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/users/me/seller-upgrade', {
      method: 'POST',
      headers: {
        Origin: 'https://store.example',
        Cookie: session.cookie,
        'X-CSRF-Token': auth.csrfToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ store_name: 'Local Shop', location: 'Chennai' }),
    }),
    env: auth.env,
  });

  assert.equal(response.status, 201);
  assert.ok(auth.batchStatements.some((statements) => statements.some((statement) => statement.sql.includes('INSERT INTO sellers'))));
});

test('account onboarding rejects missing district instead of marking setup complete', async () => {
  const auth = authenticatedEnv({ accountType: 'buyer' });
  const session = await sessionCookie('account-onboarding-no-district-session');
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/users/me/onboarding', {
      method: 'POST',
      headers: {
        Origin: 'https://store.example',
        Cookie: session.cookie,
        'X-CSRF-Token': auth.csrfToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ display_name: 'Local Shopper', username: 'local.shopper', location: '' }),
    }),
    env: auth.env,
  });

  assert.equal(response.status, 422);
  assert.equal(auth.calls.some((call) => call.sql.includes('UPDATE users SET profile_setup_completed_at')), false);
});

test('superadmin phone-data backfill encrypts legacy numbers and returns counts only', async () => {
  const auth = authenticatedEnv({
    superadmin: true,
    legacyPhoneUsers: [{ id: 'phone-user-id', phone_number: '+919876543210' }],
    legacySellerContacts: [{ id: 'seller-application-id', contact_phone: '+919123456789' }],
  });
  const session = await sessionCookie('phone-data-migration-session');
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/admin/privacy/phone-data-migration', {
      method: 'POST',
      headers: {
        Origin: 'https://store.example',
        Cookie: session.cookie,
        'X-CSRF-Token': auth.csrfToken,
        'Content-Type': 'application/json',
      },
      body: '{}',
    }),
    env: auth.env,
  });
  assert.equal(response.status, 200);
  const result = await response.json();
  assert.deepEqual(result, {
    users_encrypted: 1,
    seller_contacts_encrypted: 1,
    has_more: false,
  });
  assert.equal(JSON.stringify(result).includes('9876543210'), false);
  const updates = auth.batchStatements.flat();
  const userUpdate = updates.find((statement) => statement.sql.includes('SET phone_number = ?, phone_number_hash = ?, email = ?'));
  const sellerUpdate = updates.find((statement) => statement.sql.includes('UPDATE seller_applications SET contact_phone = ?'));
  assert.match(userUpdate.values[0], /^enc:v1:/);
  assert.match(userUpdate.values[1], /^[A-Za-z0-9_-]{43}$/);
  assert.match(sellerUpdate.values[0], /^enc:v1:/);
  assert.equal(userUpdate.values.slice(0, 3).includes('+919876543210'), false);
  assert.equal(sellerUpdate.values[0].includes('+919123456789'), false);
});

test('admin user search is superadmin-only', async () => {
  const auth = authenticatedEnv({ accountType: 'admin' });
  const session = await sessionCookie('admin-search-session');
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/admin/users?q=employee', {
      headers: { Cookie: session.cookie },
    }),
    env: auth.env,
  });

  assert.equal(response.status, 403);
});

test('superadmins can search verified employee accounts by name or email', async () => {
  const auth = authenticatedEnv({ superadmin: true });
  const session = await sessionCookie('superadmin-search-session');
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/admin/users?q=employee%40example.com', {
      headers: { Cookie: session.cookie },
    }),
    env: auth.env,
  });

  assert.equal(response.status, 200);
  assert.ok(auth.calls.some((call) => call.sql.includes('u.display_name LIKE ? ESCAPE') && call.values[0] === '%employee@example.com%'));
});

test('superadmins can grant admin access to verified employee accounts', async () => {
  const auth = authenticatedEnv({ superadmin: true });
  const session = await sessionCookie('superadmin-grant-session');
  const employeeId = '00000000-0000-4000-8000-000000000002';
  const response = await onRequest({
    request: new Request(`https://store.example/api/v1/admin/users/${employeeId}/admin`, {
      method: 'POST',
      headers: {
        Origin: 'https://store.example',
        Cookie: session.cookie,
        'X-CSRF-Token': auth.csrfToken,
        'Content-Type': 'application/json',
      },
      body: '{}',
    }),
    env: auth.env,
  });

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { id: employeeId, is_admin: true });
  assert.ok(auth.calls.some((call) => call.sql.includes("SELECT ?, ?, 'admin', ?")));
  assert.ok(auth.calls.some((call) => call.sql.includes("'admin_granted'")));
});

test('superadmins cannot grant admin access to themselves', async () => {
  const auth = authenticatedEnv({ superadmin: true });
  const session = await sessionCookie('superadmin-self-grant-session');
  const response = await onRequest({
    request: new Request(`https://store.example/api/v1/admin/users/${auth.userId}/admin`, {
      method: 'POST',
      headers: {
        Origin: 'https://store.example',
        Cookie: session.cookie,
        'X-CSRF-Token': auth.csrfToken,
        'Content-Type': 'application/json',
      },
      body: '{}',
    }),
    env: auth.env,
  });

  assert.equal(response.status, 409);
  assert.match((await response.json()).error.message, /already has superadmin access/i);
});

test('Google sign-in rejects cross-origin requests', async () => {
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/auth/google', {
      method: 'POST',
      headers: { Origin: 'https://attacker.example' },
    }),
    env: mockEnv(),
  });

  assert.equal(response.status, 403);
});

test('Google profile completion remains disabled by default', async () => {
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/auth/google/complete-profile', {
      method: 'POST',
      headers: { Origin: 'https://store.example', 'Content-Type': 'application/json' },
      body: JSON.stringify({ display_name: 'Test Shopper', account_type: 'buyer' }),
    }),
    env: mockEnv(),
  });
  assert.equal(response.status, 410);
});

test('password signup stays unavailable until account email delivery is configured', async () => {
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/auth/signup', {
      method: 'POST',
      headers: { Origin: 'https://store.example', 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Test Shopper', username: 'test.shopper', email: 'shopper@example.com', password: 'a-long-test-password', role: 'buyer' }),
    }),
    env: mockEnv(),
  });
  assert.equal(response.status, 503);
  assert.match((await response.json()).error.message, /email is not configured/i);
});

test('email OTP request rejects cross-origin requests', async () => {
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/auth/otp/request', {
      method: 'POST',
      headers: { Origin: 'https://attacker.example', 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'shopper@example.com' }),
    }),
    env: mockEnv(),
  });
  assert.equal(response.status, 403);
});

test('email OTP request does not reveal whether an account exists', async () => {
  const env = mockEnv();
  env.RESEND_API_KEY = 'test-api-key';
  env.AUTH_EMAIL_FROM = 'MakeLifeEasy <accounts@example.com>';
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/auth/otp/request', {
      method: 'POST',
      headers: { Origin: 'https://store.example', 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'unknown@example.com' }),
    }),
    env,
  });
  assert.equal(response.status, 202);
  assert.match((await response.json()).message, /if an active, verified account matches/i);
});

test('email OTP verification returns a generic failure for unknown accounts', async () => {
  const env = mockEnv();
  env.RESEND_API_KEY = 'test-api-key';
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/auth/otp/verify', {
      method: 'POST',
      headers: { Origin: 'https://store.example', 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'unknown@example.com', code: '123456' }),
    }),
    env,
  });
  assert.equal(response.status, 401);
  assert.match((await response.json()).error.message, /invalid or has expired/i);
});

test('signup email verification OTP returns a generic failure for unknown accounts', async () => {
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/auth/signup/verify-otp', {
      method: 'POST',
      headers: { Origin: 'https://store.example', 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'unknown@example.com', code: '123456' }),
    }),
    env: mockEnv(),
  });
  assert.equal(response.status, 401);
  assert.match((await response.json()).error.message, /invalid or has expired/i);
});

test('phone signup fails closed when the SMS provider is not configured', async () => {
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/auth/phone/signup/request', {
      method: 'POST',
      headers: { Origin: 'https://store.example', 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: '9876543210', name: 'Test Seller', role: 'seller', store_name: 'Test Shop' }),
    }),
    env: mockEnv(),
  });
  assert.equal(response.status, 503);
  assert.match((await response.json()).error.message, /mobile verification is not available/i);
});

test('malformed Twilio errors return a safe failure and log only sanitized diagnostics', async () => {
  const originalFetch = globalThis.fetch;
  const originalError = console.error;
  const logEntries = [];
  globalThis.fetch = async () => new Response('provider unavailable', {
    status: 503,
    headers: { 'content-type': 'text/plain' },
  });
  console.error = (...values) => logEntries.push(values);
  const env = mockEnv();
  env.TWILIO_API_KEY_SID = 'test-key-sid';
  env.TWILIO_API_KEY_SECRET = 'test-key-secret';
  env.TWILIO_VERIFY_SERVICE_SID = 'test-verify-service';
  try {
    const response = await onRequest({
      request: new Request('https://store.example/api/v1/auth/phone/signup/request', {
        method: 'POST',
        headers: { Origin: 'https://store.example', 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: '9876543210',
          name: 'Pilot Shopper',
          username: 'pilot.shopper',
          account_type: 'buyer',
        }),
      }),
      env,
    });
    assert.equal(response.status, 503);
    assert.match((await response.json()).error.message, /could not send or verify/i);
    assert.equal(logEntries.length, 1);
    assert.deepEqual(logEntries[0], [
      'Twilio Verify rejected a request',
      {
        operation: 'Verifications',
        status: 503,
        provider_code: null,
        provider_response_format: 'non-json',
      },
    ]);
    assert.equal(JSON.stringify(logEntries).includes('9876543210'), false);
  } finally {
    globalThis.fetch = originalFetch;
    console.error = originalError;
  }
});

test('phone auth methods stay hidden until the SMS provider is configured', async () => {
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/auth/methods'),
    env: mockEnv(),
  });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    phone_auth_enabled: false,
    whatsapp_auth_enabled: false,
  });
});

test('phone auth stays disabled until the phone-data encryption key is configured', async () => {
  const env = mockEnv();
  env.TWILIO_API_KEY_SID = 'test-key-sid';
  env.TWILIO_API_KEY_SECRET = 'test-key-secret';
  env.TWILIO_VERIFY_SERVICE_SID = 'test-verify-service';
  delete env.PHONE_DATA_KEY;
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/auth/methods'),
    env,
  });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    phone_auth_enabled: false,
    whatsapp_auth_enabled: false,
  });
});

test('WhatsApp OTP is advertised and requested only when explicitly enabled', async () => {
  const env = mockEnv();
  env.TWILIO_API_KEY_SID = 'test-key-sid';
  env.TWILIO_API_KEY_SECRET = 'test-key-secret';
  env.TWILIO_VERIFY_SERVICE_SID = 'test-verify-service';
  env.TWILIO_WHATSAPP_ENABLED = 'true';

  const methodsResponse = await onRequest({
    request: new Request('https://store.example/api/v1/auth/methods'),
    env,
  });
  assert.deepEqual(await methodsResponse.json(), {
    phone_auth_enabled: true,
    whatsapp_auth_enabled: true,
  });

  const originalFetch = globalThis.fetch;
  let twilioForm;
  globalThis.fetch = async (url, options) => {
    assert.match(String(url), /verify\.twilio\.com\/v2\/Services\/test-verify-service\/Verifications$/);
    twilioForm = new URLSearchParams(options.body);
    return Response.json({ status: 'pending' });
  };
  try {
    const response = await onRequest({
      request: new Request('https://store.example/api/v1/auth/phone/signup/request', {
        method: 'POST',
        headers: { Origin: 'https://store.example', 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: '9876543210',
          display_name: 'Pilot Shopper',
          username: 'pilot.shopper',
          account_type: 'buyer',
          channel: 'whatsapp',
        }),
      }),
      env,
    });
    assert.equal(response.status, 202);
    assert.equal(twilioForm.get('To'), '+919876543210');
    assert.equal(twilioForm.get('Channel'), 'whatsapp');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('WhatsApp OTP requests fail closed until the WhatsApp channel is enabled', async () => {
  const env = mockEnv();
  env.TWILIO_API_KEY_SID = 'test-key-sid';
  env.TWILIO_API_KEY_SECRET = 'test-key-secret';
  env.TWILIO_VERIFY_SERVICE_SID = 'test-verify-service';
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/auth/phone/signup/request', {
      method: 'POST',
      headers: { Origin: 'https://store.example', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        phone: '9876543210',
        display_name: 'Pilot Shopper',
        username: 'pilot.shopper',
        account_type: 'buyer',
        channel: 'whatsapp',
      }),
    }),
    env,
  });
  assert.equal(response.status, 503);
  assert.match((await response.json()).error.message, /whatsapp verification is not available/i);
});

test('private order and admin routes reject anonymous requests', async () => {
  const routes = [
    ['GET', '/api/v1/orders'],
    ['GET', '/api/v1/seller/orders'],
    ['GET', '/api/v1/admin/sellers'],
    ['GET', '/api/v1/chat/keys/me'],
    ['PUT', '/api/v1/chat/keys/me'],
    ['GET', '/api/v1/conversations'],
    ['POST', '/api/v1/conversations'],
  ];
  for (const [method, path] of routes) {
    const headers = ['POST', 'PUT'].includes(method) ? { Origin: 'https://store.example' } : {};
    const response = await onRequest({
      request: new Request(`https://store.example${path}`, { method, headers }),
      env: mockEnv(),
    });

    assert.equal(response.status, path.includes('/admin/') ? 403 : 401, path);
  }
});

test('notification center requires a signed-in account and scopes records to that account', async () => {
  const anonymous = await onRequest({
    request: new Request('https://store.example/api/v1/notifications'),
    env: mockEnv(),
  });
  assert.equal(anonymous.status, 401);

  const shopper = authenticatedEnv({ accountType: 'buyer' });
  const { cookie } = await sessionCookie('notifications-session');
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/notifications', { headers: { Cookie: cookie } }),
    env: shopper.env,
  });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { items: [], unread_count: 0 });
  const query = shopper.calls.find((call) => call.sql.includes('FROM user_notifications WHERE user_id = ?'));
  assert.deepEqual(query.values, [shopper.userId]);
  assert.match(query.sql, /campaign_id IS NULL/);
  assert.match(query.sql, /disabled_at IS NULL/);
});

test('non-admin accounts cannot send broadcast notifications', async () => {
  const shopper = authenticatedEnv({ accountType: 'buyer' });
  const { cookie } = await sessionCookie('notifications-session');
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/admin/notifications', {
      method: 'POST',
      headers: { Origin: 'https://store.example', Cookie: cookie, 'X-CSRF-Token': shopper.csrfToken, 'Content-Type': 'application/json' },
      body: JSON.stringify({ audience: 'shoppers', title: 'Service update', body: 'A service notice.' }),
    }),
    env: shopper.env,
  });
  assert.equal(response.status, 403);
});

test('admin announcements support expiry, tracking, and immediate disablement', async () => {
  const admin = authenticatedEnv({ accountType: 'admin' });
  const { cookie } = await sessionCookie('announcement-lifecycle-session');
  const sent = await onRequest({
    request: new Request('https://store.example/api/v1/admin/notifications', {
      method: 'POST',
      headers: { Origin: 'https://store.example', Cookie: cookie, 'X-CSRF-Token': admin.csrfToken, 'Content-Type': 'application/json' },
      body: JSON.stringify({ audience: 'shoppers', title: 'Market update', body: 'A short service update.', expires_in: '30d' }),
    }),
    env: admin.env,
  });
  assert.equal(sent.status, 201);
  const sentBody = await sent.json();
  assert.equal(sentBody.sent, true);
  assert.ok(sentBody.expires_at);
  const statements = admin.batchStatements[0];
  assert.ok(statements.some((statement) => statement.sql.includes('INSERT INTO admin_notification_campaigns') && Date.parse(statement.values[7]) > Date.now()));
  assert.ok(statements.some((statement) => statement.sql.includes('INSERT INTO user_notifications') && statement.sql.includes('campaign_id')));

  const announcements = await onRequest({
    request: new Request('https://store.example/api/v1/admin/notifications', { headers: { Cookie: cookie } }),
    env: admin.env,
  });
  assert.equal(announcements.status, 200);
  assert.deepEqual(await announcements.json(), { items: [] });

  const disabled = await onRequest({
    request: new Request(`https://store.example/api/v1/admin/notifications/${sentBody.id}/disable`, {
      method: 'PATCH',
      headers: { Origin: 'https://store.example', Cookie: cookie, 'X-CSRF-Token': admin.csrfToken },
    }),
    env: admin.env,
  });
  assert.equal(disabled.status, 200);
  assert.deepEqual(await disabled.json(), { disabled: true });
  assert.ok(admin.calls.some((call) => call.sql.includes('UPDATE admin_notification_campaigns') && call.sql.includes('disabled_at')));
});

test('delivery applicants can submit protected details and administrators can review them', async () => {
  const shopper = authenticatedEnv({ accountType: 'buyer' });
  const { cookie } = await sessionCookie('delivery-application-session');
  const submitted = await onRequest({
    request: new Request('https://store.example/api/v1/delivery/application', {
      method: 'POST',
      headers: { Origin: 'https://store.example', Cookie: cookie, 'X-CSRF-Token': shopper.csrfToken, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        application_type: 'rider',
        contact_phone: '9876543210',
        district_code: 'CHENNAI',
        transport_mode: 'motorcycle',
        availability: 'Weekday evenings',
        experience: 'Local deliveries',
        applicant_note: 'Available to start soon.',
      }),
    }),
    env: shopper.env,
  });
  assert.equal(submitted.status, 201);
  const application = await submitted.json();
  assert.equal(application.submitted, true);
  const applicationInsert = shopper.batchStatements[0].find((statement) => statement.sql.includes('INSERT INTO delivery_applications'));
  assert.ok(applicationInsert.values.some((value) => typeof value === 'string' && value.startsWith('enc:v1:')));
  assert.equal(applicationInsert.values.includes('9876543210'), false);
  assert.ok(shopper.batchStatements[0].some((statement) => statement.sql.includes('delivery_application_received')));

  const status = await onRequest({
    request: new Request('https://store.example/api/v1/delivery/application', { headers: { Cookie: cookie } }),
    env: shopper.env,
  });
  assert.equal(status.status, 200);
  assert.deepEqual(await status.json(), { application: null });

  const admin = authenticatedEnv({ accountType: 'admin' });
  const { cookie: adminCookie } = await sessionCookie('delivery-admin-session');
  const reviewed = await onRequest({
    request: new Request('https://store.example/api/v1/admin/delivery-applications/00000000-0000-4000-8000-000000000099/approve', {
      method: 'POST',
      headers: { Origin: 'https://store.example', Cookie: adminCookie, 'X-CSRF-Token': admin.csrfToken, 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason: 'Welcome to the delivery team.' }),
    }),
    env: admin.env,
  });
  assert.equal(reviewed.status, 200);
  assert.deepEqual(await reviewed.json(), { id: '00000000-0000-4000-8000-000000000099', status: 'approved' });
  assert.ok(admin.batchStatements[0].some((statement) => statement.sql.includes('UPDATE delivery_applications')));
  assert.ok(admin.batchStatements[0].some((statement) => statement.values.includes('delivery_application_approved')));
});

test('delivery application routes and shopper saved picks enforce role boundaries', async () => {
  const shopper = authenticatedEnv({ accountType: 'buyer', savedProductRows: [productRow] });
  const { cookie } = await sessionCookie('role-boundary-session');
  const saved = await onRequest({
    request: new Request('https://store.example/api/v1/users/me/saved', { headers: { Cookie: cookie } }),
    env: shopper.env,
  });
  assert.equal(saved.status, 200);
  assert.equal((await saved.json()).items[0].id, 'product-id');

  const adminQueueDenied = await onRequest({
    request: new Request('https://store.example/api/v1/admin/delivery-applications', { headers: { Cookie: cookie } }),
    env: shopper.env,
  });
  assert.equal(adminQueueDenied.status, 403);

  const admin = authenticatedEnv({ accountType: 'admin' });
  const { cookie: adminCookie } = await sessionCookie('saved-role-boundary-session');
  const savedDenied = await onRequest({
    request: new Request('https://store.example/api/v1/users/me/saved', { headers: { Cookie: adminCookie } }),
    env: admin.env,
  });
  assert.equal(savedDenied.status, 403);
});

test('Cloudflare resource usage is superadmin-only and keeps the API token server-side', async () => {
  const shopper = authenticatedEnv({ accountType: 'buyer' });
  const { cookie } = await sessionCookie('cloud-usage-session');
  const denied = await onRequest({
    request: new Request('https://store.example/api/v1/superadmin/cloud-usage', { headers: { Cookie: cookie } }),
    env: shopper.env,
  });
  assert.equal(denied.status, 403);

  const superadmin = authenticatedEnv({ accountType: 'buyer', superadmin: true });
  superadmin.env.CLOUDFLARE_API_TOKEN = 'server-only-token';
  superadmin.env.CLOUDFLARE_ACCOUNT_ID = 'a'.repeat(32);
  superadmin.env.CLOUDFLARE_D1_DATABASE_ID = '00000000-0000-4000-8000-000000000099';
  superadmin.env.PRODUCT_MEDIA = {
    async list() {
      return { objects: [{ size: 1024 }, { size: 2048 }], truncated: false };
    },
  };
  const originalFetch = globalThis.fetch;
  let authorization;
  globalThis.fetch = async (url, options) => {
    assert.match(String(url), /\/d1\/database\/00000000-0000-4000-8000-000000000099/);
    authorization = options.headers.authorization;
    return Response.json({ success: true, result: { name: 'pilot-db', num_tables: 26, file_size: 4096 } });
  };
  try {
    const response = await onRequest({
      request: new Request('https://store.example/api/v1/superadmin/cloud-usage', { headers: { Cookie: cookie } }),
      env: superadmin.env,
    });
    assert.equal(response.status, 200);
    const result = await response.json();
    assert.equal(result.d1.file_size_bytes, 4096);
    assert.deepEqual(result.r2, { object_count: 2, stored_bytes: 3072 });
    assert.equal(authorization, 'Bearer server-only-token');
    assert.equal(JSON.stringify(result).includes('server-only-token'), false);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('seller order access requires an approved owner membership', async () => {
  const inactive = authenticatedEnv({ sellerStatus: 'suspended' });
  const { cookie: inactiveCookie } = await sessionCookie('valid-session');
  const inactiveResponse = await onRequest({
    request: new Request('https://store.example/api/v1/seller/orders', { headers: { Cookie: inactiveCookie } }),
    env: inactive.env,
  });
  assert.equal(inactiveResponse.status, 403);

  const nonOwner = authenticatedEnv({ memberRole: 'staff' });
  const { cookie: nonOwnerCookie } = await sessionCookie('valid-session');
  const nonOwnerResponse = await onRequest({
    request: new Request('https://store.example/api/v1/seller/orders', { headers: { Cookie: nonOwnerCookie } }),
    env: nonOwner.env,
  });
  assert.equal(nonOwnerResponse.status, 403);

  const active = authenticatedEnv();
  const { cookie: activeCookie } = await sessionCookie('valid-session');
  const activeResponse = await onRequest({
    request: new Request('https://store.example/api/v1/seller/orders', { headers: { Cookie: activeCookie } }),
    env: active.env,
  });
  assert.equal(activeResponse.status, 200);
  const orderQuery = active.calls.find((call) => call.sql.includes('FROM orders o'));
  assert.deepEqual(orderQuery.values, [active.sellerId, 100, 0]);
});

test('seller order history supports bounded pagination for complete exports', async () => {
  const auth = authenticatedEnv();
  const session = await sessionCookie('seller-order-export-pagination-session');
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/seller/orders?limit=20&offset=40', {
      headers: { Cookie: session.cookie },
    }),
    env: auth.env,
  });

  assert.equal(response.status, 200);
  const result = await response.json();
  assert.deepEqual(result, {
    items: [],
    total: 0,
    summary: {
      total_orders: 0,
      placed_orders: 0,
      in_progress_orders: 0,
      delivered_orders: 0,
      cancelled_orders: 0,
    },
    next_offset: null,
  });
  const orderQuery = auth.calls.find((call) => call.sql.includes('FROM orders o'));
  assert.deepEqual(orderQuery.values, [auth.sellerId, 20, 40]);

  const invalidResponse = await onRequest({
    request: new Request('https://store.example/api/v1/seller/orders?limit=101', {
      headers: { Cookie: session.cookie },
    }),
    env: auth.env,
  });
  assert.equal(invalidResponse.status, 422);
});

test('seller product inventory supports bounded pagination for complete exports', async () => {
  const auth = authenticatedEnv();
  const session = await sessionCookie('seller-product-export-pagination-session');
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/seller/products?limit=20&offset=40', {
      headers: { Cookie: session.cookie },
    }),
    env: auth.env,
  });

  assert.equal(response.status, 200);
  const productQuery = auth.calls.find((call) => call.sql.includes('FROM products p') && call.sql.includes('LIMIT ? OFFSET ?'));
  assert.deepEqual(productQuery.values, [auth.sellerId, 20, 40]);
  const invalidResponse = await onRequest({
    request: new Request('https://store.example/api/v1/seller/products?offset=-1', {
      headers: { Cookie: session.cookie },
    }),
    env: auth.env,
  });
  assert.equal(invalidResponse.status, 422);
});

test('admin seller review is restricted and decrypts encrypted application account emails', async () => {
  const shopper = authenticatedEnv({ accountType: 'buyer' });
  const { cookie } = await sessionCookie('valid-session');
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/admin/sellers', { headers: { Cookie: cookie } }),
    env: shopper.env,
  });
  assert.equal(response.status, 403);

  const superadmin = authenticatedEnv({
    accountType: 'buyer',
    superadmin: true,
    adminSellerRows: [{
      email: await encryptedPersonalDataForTest('seller@example.com', 'account-email'),
      phone_verified_at: null,
      contact_phone: null,
      business_address: null,
      product_categories: '[]',
    }],
  });
  const superadminResponse = await onRequest({
    request: new Request('https://store.example/api/v1/admin/sellers', { headers: { Cookie: cookie } }),
    env: superadmin.env,
  });
  assert.equal(superadminResponse.status, 200);
  const [application] = await superadminResponse.json();
  assert.equal(application.email, 'seller@example.com');
  assert.match(superadmin.calls.find((call) => call.sql.includes('FROM sellers s') && call.sql.includes('seller_applications sa')).sql, /COALESCE\(u\.email_encrypted, u\.email\)/);
});

test('public seller pages expose only active shop details and approved products', async () => {
  const sellerRow = {
    id: 'seller-id',
    slug: 'local-maker',
    display_name: 'Local Maker',
    bio: 'Made locally',
    avatar_media_id: null,
    delivery_radius_km: 12,
    delivery_over_30: 0,
    district: 'Chennai',
    business_description: 'Small-batch goods',
    owner_name: 'Maker Name',
    owner_username: 'maker.name',
    innovate_score: 25,
    contact_enabled: 0,
    follower_count: 4,
  };
  const calls = [];
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/sellers/local-maker'),
    env: mockEnv({ calls, publicSellerRow: sellerRow }),
  });

  assert.equal(response.status, 200);
  const result = await response.json();
  assert.equal(result.seller.slug, 'local-maker');
  assert.equal(result.seller.bio, 'Made locally');
  assert.equal(result.seller.owner_name, 'Maker Name');
  assert.equal(result.seller.delivery_radius_km, 12);
  assert.equal(result.products[0].name, 'Filter coffee');
  assert.equal(Object.hasOwn(result.seller, 'owner_user_id'), false);
  assert.equal(Object.hasOwn(result.seller, 'contact_phone'), false);
  assert.equal(Object.hasOwn(result.seller, 'email'), false);
  assert.match(calls[0], /s\.status = 'active'/);
  assert.match(calls[1], /p\.status = 'active'/);
});

test('public seller pages do not resolve inactive or missing shops', async () => {
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/sellers/inactive-shop'),
    env: mockEnv(),
  });

  assert.equal(response.status, 404);
});
