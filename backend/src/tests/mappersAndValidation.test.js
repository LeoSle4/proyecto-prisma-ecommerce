import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildProductSlug,
  extractProductIdFromSlug,
  mapCategoryToLine,
  matchesProductSearch,
  normalizeLineFilter,
  normalizeSearchText,
  parsePositiveLimit,
  PUBLIC_STORE_LINES,
} from '../utils/mappers.js';
import { groupRowsIntoProducts } from '../services/catalogService.js';
import { createOrderSchema } from '../services/orderService.js';

describe('mappers de catálogo, portada (M1) y búsqueda global (M8)', () => {
  it('genera y extrae el id desde el slug correctamente', () => {
    const slug = buildProductSlug(42, 'Polera Oversize Negra');
    assert.equal(slug, 'polera-oversize-negra-42');
    assert.equal(extractProductIdFromSlug(slug), 42);
    assert.equal(extractProductIdFromSlug('99'), 99);
    assert.equal(extractProductIdFromSlug('sin-numero'), null);
  });

  it('recorta los separadores de los extremos del slug', () => {
    assert.equal(buildProductSlug(7, '  -- Arnés Menta !! '), 'arnes-menta-7');
    assert.equal(buildProductSlug(8, '---'), 'producto-8');
  });

  it('mapea las categorías canónicas del gestor hacia líneas del e-commerce', () => {
    assert.equal(mapCategoryToLine('Ropa Juvenil Femenina'), 'FEMENINA');
    assert.equal(mapCategoryToLine('Ropa Urbana'), 'URBANA');
    assert.equal(mapCategoryToLine('Ropa de Mascotas'), 'MASCOTAS');
    assert.equal(mapCategoryToLine('Accesorios', 'Gorra urbana bordada Prisma Negra'), 'URBANA');
    assert.equal(mapCategoryToLine('Paseo', 'Arnés acolchado antitirones Menta'), 'MASCOTAS');
  });

  it('normaliza filtros de línea válidos e ignora inválidos', () => {
    assert.equal(normalizeLineFilter('urbana'), 'URBANA');
    assert.equal(normalizeLineFilter('MASCOTAS'), 'MASCOTAS');
    assert.equal(normalizeLineFilter('otra'), null);
  });

  it('expone las 3 líneas de colección oficiales vinculadas a las categorías V2', () => {
    assert.equal(PUBLIC_STORE_LINES.length, 3);
    assert.deepEqual(
      PUBLIC_STORE_LINES.map((line) => line.id),
      ['FEMENINA', 'URBANA', 'MASCOTAS'],
    );
  });

  it('normaliza texto de búsqueda eliminando tildes y espacios redundantes', () => {
    assert.equal(
      normalizeSearchText('  Pantalón   Palazzo de Satén  '),
      'pantalon palazzo de saten',
    );
    assert.equal(normalizeSearchText('Cárdigan / Arnés'), 'cardigan / arnes');
  });

  it('coincide productos por nombre, categoría o línea sin importar tildes ni orden de palabras', () => {
    const product = {
      id: 1,
      name: 'Blusa de satén cuello halter Perla',
      category: 'Ropa Juvenil Femenina',
      line: 'FEMENINA',
      description: 'Blusa fluida en satén suave.',
    };

    assert.equal(matchesProductSearch(product, 'saten'), true);
    assert.equal(matchesProductSearch(product, 'blusa perla'), true);
    assert.equal(matchesProductSearch(product, 'femenina'), true);
    assert.equal(matchesProductSearch(product, 'jogger'), false);
  });

  it('valida límites numéricos positivos con tope máximo', () => {
    assert.equal(parsePositiveLimit('8', 4, 24), 8);
    assert.equal(parsePositiveLimit('100', 8, 24), 24);
    assert.equal(parsePositiveLimit('-5', 8, 24), 8);
    assert.equal(parsePositiveLimit('', null, 24), null);
  });

  it('agrupa filas de PostgreSQL respetando v_inventory_availability sin exponer costos ni SKU', () => {
    const rows = [
      {
        product_id: 6,
        product_name: 'Polera oversize negra',
        product_description: 'Polera con capucha.',
        product_image_url: null,
        product_created_at: '2026-11-15T00:00:00.000Z',
        category_id: 2,
        category_name: 'Ropa Urbana',
        variant_id: 201,
        size_label: 'M',
        color_label: 'Negro',
        sale_price: '59.90',
        available_stock: 4,
      },
      {
        product_id: 6,
        product_name: 'Polera oversize negra',
        product_description: 'Polera con capucha.',
        product_image_url: null,
        product_created_at: '2026-11-15T00:00:00.000Z',
        category_id: 2,
        category_name: 'Ropa Urbana',
        variant_id: 202,
        size_label: 'L',
        color_label: 'Negro',
        sale_price: '59.90',
        available_stock: 0,
      },
    ];

    const grouped = groupRowsIntoProducts(rows);
    assert.equal(grouped.length, 1);
    assert.equal(grouped[0].slug, 'polera-oversize-negra-6');
    assert.equal(grouped[0].line, 'URBANA');
    assert.equal(grouped[0].variants.length, 2);
    assert.equal(grouped[0].variants[0].salePrice, 59.9);
    assert.equal(grouped[0].variants[0].availableStock, 4);
    assert.equal('costPrice' in grouped[0].variants[0], false);
    assert.equal('sku' in grouped[0].variants[0], false);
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
