import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildProductSlug,
  extractProductIdFromSlug,
  mapCategoryToLine,
  normalizeLineFilter,
} from '../utils/mappers.js';
import { createOrderSchema } from '../services/orderService.js';

describe('mappers de catálogo', () => {
  it('genera y extrae el id desde el slug correctamente', () => {
    const slug = buildProductSlug(42, 'Polera Oversize Negra');
    assert.equal(slug, 'polera-oversize-negra-42');
    assert.equal(extractProductIdFromSlug(slug), 42);
    assert.equal(extractProductIdFromSlug('99'), 99);
    assert.equal(extractProductIdFromSlug('sin-numero'), null);
  });

  it('mapea las categorías canónicas del gestor hacia líneas del e-commerce', () => {
    assert.equal(mapCategoryToLine('Ropa Juvenil Femenina'), 'FEMENINA');
    assert.equal(mapCategoryToLine('Ropa Urbana'), 'URBANA');
    assert.equal(mapCategoryToLine('Ropa de Mascotas'), 'MASCOTAS');
  });

  it('normaliza filtros de línea válidos e ignora inválidos', () => {
    assert.equal(normalizeLineFilter('urbana'), 'URBANA');
    assert.equal(normalizeLineFilter('MASCOTAS'), 'MASCOTAS');
    assert.equal(normalizeLineFilter('otra'), null);
  });
});

describe('esquema de validación de pedidos públicos', () => {
  it('acepta un payload de checkout válido', () => {
    const result = createOrderSchema.safeParse({
      customerName: 'Ana Pérez',
      customerPhone: '987654321',
      shippingAddress: 'Jr. General Prado 450',
      reference: 'Frente al parque',
      deliveryScope: 'LOCAL',
      requestedPaymentMethod: 'YAPE',
      items: [{ variantId: 101, quantity: 2 }],
    });

    assert.equal(result.success, true);
  });

  it('rechaza celular inválido o carrito vacío', () => {
    const badPhone = createOrderSchema.safeParse({
      customerName: 'Ana Pérez',
      customerPhone: '123456789',
      shippingAddress: 'Jr. General Prado 450',
      items: [{ variantId: 101, quantity: 1 }],
    });
    assert.equal(badPhone.success, false);

    const emptyItems = createOrderSchema.safeParse({
      customerName: 'Ana Pérez',
      customerPhone: '987654321',
      shippingAddress: 'Jr. General Prado 450',
      items: [],
    });
    assert.equal(emptyItems.success, false);
  });
});
