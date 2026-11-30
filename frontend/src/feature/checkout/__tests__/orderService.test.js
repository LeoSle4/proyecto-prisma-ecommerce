import { afterEach, describe, expect, it, vi } from 'vitest';
import { orderService } from '../services/orderService';

const payload = {
  requestKey: '11111111-1111-4111-8111-111111111111',
  customerName: 'María Núñez', customerPhone: '987654321',
  shippingAddress: 'Jr. General Prado 450', deliveryScope: 'NACIONAL',
  items: [{ variantId: 201, quantity: 2, salePrice: 0.01 }],
};
afterEach(() => vi.unstubAllGlobals());
function respond(body, status = 200) {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status })));
}
describe('orderService API', () => {
  it('envía IDs y cantidades, adapta ámbito y conserva requestKey', async () => {
    respond({ code: 'WEB-2026-00001', deliveryScope: 'NATIONAL' });
    const order = await orderService.createOrder(payload);
    const [url, options] = fetch.mock.calls[0];
    expect(url).toContain('/api/public/orders');
    expect(options.method).toBe('POST');
    const body = JSON.parse(options.body);
    expect(body.items).toEqual([{ variantId: 201, quantity: 2 }]);
    expect(body.deliveryScope).toBe('NATIONAL');
    expect(body.requestKey).toBe(payload.requestKey);
    expect(order.deliveryScope).toBe('NACIONAL');
  });
  it('admite entrega local', async () => {
    respond({ deliveryScope: 'LOCAL' });
    expect((await orderService.createOrder({ ...payload, deliveryScope: 'LOCAL' })).deliveryScope).toBe('LOCAL');
  });
  it.each([
    [null, /inválidos/],
    [{ ...payload, customerName: '' }, /nombre/],
    [{ ...payload, customerPhone: '123' }, /celular/],
    [{ ...payload, shippingAddress: '' }, /dirección/],
    [{ ...payload, items: [] }, /vacío/],
  ])('valida antes de enviar', async (value, message) => {
    respond({});
    await expect(orderService.createOrder(value)).rejects.toThrow(message);
    expect(fetch).not.toHaveBeenCalled();
  });
  it('consulta el pedido real normalizando su código', async () => {
    respond({ code: 'WEB-2026-00001' });
    await orderService.getOrderByCode(' web-2026-00001 ');
    expect(fetch.mock.calls[0][0]).toContain('/orders/WEB-2026-00001');
  });
  it.each([400, 404, 409, 500])('conserva error HTTP %s y details', async (status) => {
    respond({ message: 'No disponible', details: { variantId: 201 } }, status);
    await expect(orderService.createOrder(payload)).rejects.toMatchObject({ status, details: { variantId: 201 } });
  });
  it('no crea pedidos ficticios si falla la red', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    await expect(orderService.createOrder(payload)).rejects.toThrow('Failed to fetch');
  });
});
