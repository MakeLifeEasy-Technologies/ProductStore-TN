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
