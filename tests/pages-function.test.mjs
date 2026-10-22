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

function mockEnv() {
  const db = {
    prepare(sql) {
      return {
        bind() {
          return this;
        },
        async first() {
          if (sql.includes('RETURNING request_count')) return { request_count: 1 };
          return sql.includes('SELECT 1') ? { value: 1 } : null;
        },
        async all() {
          return sql.includes('FROM products') ? { results: [productRow] } : { results: [] };
        },
      };
    },
  };
  return { DB: db, GOOGLE_CLIENT_ID: 'test-client' };
}

async function sessionCookie(rawToken) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(rawToken));
  const hash = Buffer.from(digest).toString('base64url');
  return { hash, cookie: `mle_session=${rawToken}` };
}

function authenticatedEnv({ accountType = 'seller', sellerStatus = 'active', memberRole = 'owner', superadmin = false } = {}) {
  const userId = 'user-id';
  const sellerId = 'seller-id';
  const csrfToken = 'csrf-token';
  const calls = [];
  const db = {
    prepare(sql) {
      const call = { sql, values: [] };
      calls.push(call);
      return {
        bind(...values) {
          call.values = values;
          return this;
        },
        async first() {
          if (sql.includes('FROM auth_sessions')) return { id: 'session-id', user_id: userId, csrf_token: csrfToken };
          if (sql.includes('FROM users u')) {
            return {
              id: userId, display_name: 'Test User', email: 'test@example.com', bio: '',
              account_type: accountType, status: 'active', email_verified_at: '2026-10-22T00:00:00Z', shopping_district_id: null,
            };
          }
          if (sql.includes('FROM seller_members sm JOIN sellers s')) {
            if (!sql.includes("sm.role = 'owner'") || memberRole !== 'owner') return null;
            return { id: sellerId, display_name: 'Test Shop', slug: 'test-shop', status: sellerStatus };
          }
          return null;
        },
        async all() {
          if (sql.includes('FROM user_roles')) return { results: superadmin ? [{ role_code: 'superadmin' }] : [] };
          if (sql.includes('FROM seller_members sm JOIN sellers s')) return { results: [] };
          if (sql.includes('FROM orders o')) return { results: [] };
          return { results: [] };
        },
      };
    },
  };
  return { env: { DB: db }, calls, csrfToken, userId, sellerId };
}

test('readiness route checks D1 and returns ready', async () => {
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/health/ready'),
    env: mockEnv(),
  });

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: 'ready', database: 'ok' });
});

test('product listing maps D1 rows into the public API shape', async () => {
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/products'),
    env: mockEnv(),
  });
  const result = await response.json();

  assert.equal(response.status, 200);
  assert.equal(result.items.length, 1);
  assert.equal(result.items[0].name, 'Filter coffee');
  assert.equal(result.items[0].seller.display_name, 'Local Maker');
  assert.equal(result.items[0].variant.price_paise, 25000);
  assert.equal(result.next_cursor, null);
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

test('Google profile completion requires an authenticated session', async () => {
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/auth/google/complete-profile', {
      method: 'POST',
      headers: { Origin: 'https://store.example', 'Content-Type': 'application/json' },
      body: JSON.stringify({ display_name: 'Test Shopper', account_type: 'buyer' }),
    }),
    env: mockEnv(),
  });
  assert.equal(response.status, 401);
});

test('password signup stays unavailable until account email delivery is configured', async () => {
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/auth/signup', {
      method: 'POST',
      headers: { Origin: 'https://store.example', 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Test Shopper', email: 'shopper@example.com', password: 'a-long-test-password', role: 'buyer' }),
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

test('phone auth methods stay hidden until the SMS provider is configured', async () => {
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/auth/methods'),
    env: mockEnv(),
  });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { phone_auth_enabled: false });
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
  assert.deepEqual(orderQuery.values, [active.sellerId]);
});

test('admin seller review is unavailable to authenticated shoppers', async () => {
  const shopper = authenticatedEnv({ accountType: 'buyer' });
  const { cookie } = await sessionCookie('valid-session');
  const response = await onRequest({
    request: new Request('https://store.example/api/v1/admin/sellers', { headers: { Cookie: cookie } }),
    env: shopper.env,
  });
  assert.equal(response.status, 403);

  const superadmin = authenticatedEnv({ accountType: 'buyer', superadmin: true });
  const superadminResponse = await onRequest({
    request: new Request('https://store.example/api/v1/admin/sellers', { headers: { Cookie: cookie } }),
    env: superadmin.env,
  });
  assert.equal(superadminResponse.status, 200);
});
