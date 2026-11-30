import { apiClient } from '../../../core/api/apiClient';
import { validateName, validatePhone } from '../../../shared/utils/validators';

function normalizeOrder(order) {
  return { ...order, deliveryScope: order.deliveryScope === 'NATIONAL' ? 'NACIONAL' : order.deliveryScope };
}

export async function createOrder(payload) {
  if (!payload || typeof payload !== 'object') throw new Error('Datos del pedido inválidos.');
  if (!validateName(payload.customerName)) throw new Error('Ingresa un nombre válido (mínimo 3 letras).');
  if (!validatePhone(payload.customerPhone)) throw new Error('Ingresa un número de celular válido de 9 dígitos.');
  if (!payload.shippingAddress || payload.shippingAddress.trim().length < 5) throw new Error('Ingresa una dirección de entrega válida.');
  if (!Array.isArray(payload.items) || !payload.items.length) throw new Error('Tu carrito está vacío.');
  return normalizeOrder(await apiClient('/api/public/orders', {
    method: 'POST',
    body: {
      requestKey: payload.requestKey,
      customerName: payload.customerName, customerPhone: payload.customerPhone,
      shippingAddress: payload.shippingAddress, reference: payload.reference,
      deliveryScope: payload.deliveryScope === 'NACIONAL' ? 'NATIONAL' : payload.deliveryScope,
      requestedPaymentMethod: payload.requestedPaymentMethod,
      items: payload.items.map(({ variantId, quantity }) => ({ variantId, quantity })),
    },
  }));
}

export async function getOrderByCode(code) {
  return normalizeOrder(await apiClient(`/api/public/orders/${encodeURIComponent(String(code).trim().toUpperCase())}`));
}
export const orderService = { createOrder, getOrderByCode };
