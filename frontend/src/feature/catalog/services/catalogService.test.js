import { afterEach, expect, it, vi } from 'vitest';
import { getProducts, getProductBySlug, createVariantResolver } from './catalogService';
import { reconcileCart, sanitizeSelection } from '../../../core/context/cartState';

afterEach(() => vi.unstubAllGlobals());
const products = [{ id: 1, slug: 'polera-1', name: 'Polera', variants: [{ id: 7, salePrice: 20, availableStock: 2 }] }];
it('obtiene catálogo y codifica filtros', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify(products))));
  expect(await getProducts({ search: 'talla & color' })).toEqual(products);
  expect(fetch.mock.calls[0][0]).toContain('search=talla+%26+color');
});
it('consulta el slug real sin catálogo ficticio', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify(products[0]))));
  expect(await getProductBySlug('polera-1')).toEqual(products[0]);
  expect(fetch.mock.calls[0][0]).toContain('/products/polera-1');
});
it('rechaza respuestas incompletas en vez de declarar agotados', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}')));
  await expect(getProducts()).rejects.toThrow(/válida/);
});
it('cada respuesta tiene su resolver independiente, sin variantes obsoletas', () => {
  const resolve = createVariantResolver(products);
  const rows = reconcileCart([{ variantId: 7, quantity: 5 }], resolve);
  expect(rows[0]).toMatchObject({ quantity: 2, salePrice: 20, unavailable: false });
  expect(reconcileCart(rows, createVariantResolver([]))[0].unavailable).toBe(true);
  expect(resolve(7)).not.toBeNull();
});
it('almacena únicamente selección válida', () => {
  expect(sanitizeSelection([null, {}, { variantId: 7, quantity: 2, salePrice: 1 }, { variantId: 8, quantity: Infinity }]))
    .toEqual([{ variantId: 7, quantity: 2 }]);
  expect(sanitizeSelection(null)).toEqual([]);
});
