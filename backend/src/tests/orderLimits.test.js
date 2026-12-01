import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';

process.env.ORDER_LOOKUP_RATE_LIMIT_MAX = '2';
process.env.TRUST_PROXY = '1';

const { createApp } = await import('../app.js');
const { createOrderSchema, createPublicOrder } = await import('../services/orderService.js');

const order = (overrides = {}) => ({
  customerName: 'María Pérez',
  customerPhone: '987654321',
  shippingAddress: 'Av. Los Olivos 123',
  items: [{ variantId: 1, quantity: 1 }],
  ...overrides,
});

describe('public order caps', () => {
  it('accepts an order at the limits', () => {
    const items = Array.from({ length: 20 }, (_, index) => ({ variantId: index + 1, quantity: 10 }));
    const result = createOrderSchema.safeParse(
      order({ items, shippingAddress: 'a'.repeat(200), reference: 'b'.repeat(200) }),
    );
    assert.equal(result.success, true);
  });

  it('rejects quantities, lines and texts above the limits', () => {
    const tooMany = Array.from({ length: 21 }, (_, index) => ({ variantId: index + 1, quantity: 1 }));
    const invalid = [
      { items: [{ variantId: 1, quantity: 11 }] },
      { items: tooMany },
      { shippingAddress: 'a'.repeat(201) },
      { reference: 'b'.repeat(201) },
      { requestKey: 'c'.repeat(65) },
    ];
    for (const overrides of invalid) {
      assert.equal(createOrderSchema.safeParse(order(overrides)).success, false);
    }
  });

  it('rejects repeated lines that add up above the limit before using the database', async () => {
    const items = [
      { variantId: 1, quantity: 6 },
      { variantId: 1, quantity: 5 },
    ];
    await assert.rejects(createPublicOrder(order({ items })), { status: 400 });
  });
});

describe('order lookup rate limit', () => {
  let server;
  let url;

  before(async () => {
    server = createApp().listen(0);
    await new Promise((resolve) => server.once('listening', resolve));
    url = `http://127.0.0.1:${server.address().port}/api/public/orders`;
  });

  after(() => server.close());

  // A blank code fails validation before any database access
  const lookup = (ip) => fetch(`${url}/%20`, { headers: { 'X-Forwarded-For': ip } });

  it('rejects a client that exceeds the limit with 429 and Retry-After', async () => {
    assert.equal((await lookup('203.0.113.1')).status, 400);
    assert.equal((await lookup('203.0.113.1')).status, 400);

    const blocked = await lookup('203.0.113.1');
    assert.equal(blocked.status, 429);
    assert.ok(Number(blocked.headers.get('retry-after')) > 0);
    assert.equal((await lookup('203.0.113.2')).status, 400);
  });
});
