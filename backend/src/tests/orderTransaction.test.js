import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pool } from '../config/db.js';
import { createPublicOrder } from '../services/orderService.js';

test('un reintento toma el lock antes de consultar la clave y devuelve el pedido existente', async (t) => {
  const statements = [];
  const client = {
    query: async (sql) => {
      statements.push(sql);
      if (sql.includes('SELECT * FROM orders')) return { rows: [{ id: 1, order_code: 'WEB-2026-00001' }] };
      return { rows: [] };
    },
    release: () => statements.push('RELEASE'),
  };
  t.mock.method(pool, 'connect', async () => client);
  const order = await createPublicOrder({
    requestKey: '11111111-1111-4111-8111-111111111111',
    customerName: 'Maria Perez', customerPhone: '987654321', shippingAddress: 'Calle Lima 123',
    items: [{ variantId: 1, quantity: 1 }],
  });
  assert.equal(order.code, 'WEB-2026-00001');
  assert.equal(statements[0], 'BEGIN');
  assert.match(statements[1], /pg_advisory_xact_lock/);
  assert.match(statements[2], /request_key/);
  assert.ok(!statements.some((sql) => sql.includes('INSERT')));
  assert.deepEqual(statements.slice(-2), ['COMMIT', 'RELEASE']);
});
