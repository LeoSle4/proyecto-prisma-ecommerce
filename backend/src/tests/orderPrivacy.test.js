import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { toPublicTracking } from '../utils/orderPrivacy.js';

const order = {
  code: 'WEB-2026-00001',
  status: 'SHIPPED',
  createdAt: '2026-11-29T12:00:00.000Z',
  requestKey: '3f1c2b9e-8a7d-4c6b-9e5f-1a2b3c4d5e6f',
  customerName: 'María José Pérez',
  customerPhone: '987654321',
  shippingAddress: 'Jr. General Prado 450, Huánuco',
  reference: 'Frente a la plazuela',
  deliveryScope: 'LOCAL',
  requestedPaymentMethod: 'YAPE',
  shippingCost: 0,
  items: [{ variantId: 101, name: 'Blusa', size: 'S', color: 'Marfil', quantity: 1, unitPrice: 69.9, subtotal: 69.9 }],
  subtotal: 69.9,
  courier: 'Olva Courier',
  trackingNumber: 'OLV-884210',
};

describe('toPublicTracking', () => {
  it('hides personal data that a guessed order code would expose', () => {
    const tracked = toPublicTracking(order);

    assert.equal(tracked.customerName, 'María J.');
    assert.equal(tracked.customerPhone, '******321');
    assert.equal(tracked.shippingAddress, null);
    assert.equal(tracked.reference, null);
    assert.equal('requestKey' in tracked, false);
  });

  it('keeps what the tracking page needs', () => {
    const tracked = toPublicTracking(order);

    assert.equal(tracked.code, 'WEB-2026-00001');
    assert.equal(tracked.status, 'SHIPPED');
    assert.equal(tracked.courier, 'Olva Courier');
    assert.equal(tracked.trackingNumber, 'OLV-884210');
    assert.deepEqual(tracked.items, order.items);
    assert.equal(tracked.subtotal, 69.9);
  });

  it('handles single names and short phones', () => {
    const tracked = toPublicTracking({ ...order, customerName: 'Ana', customerPhone: '12' });

    assert.equal(tracked.customerName, 'Ana');
    assert.equal(tracked.customerPhone, '***');
  });

  it('does not modify the original order', () => {
    toPublicTracking(order);

    assert.equal(order.customerPhone, '987654321');
  });
});
