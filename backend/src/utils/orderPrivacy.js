function maskName(name = '') {
  const [first = '', second = ''] = String(name).trim().split(/\s+/);
  return second ? `${first} ${second[0].toUpperCase()}.` : first;
}

function maskPhone(phone = '') {
  const digits = String(phone);
  return digits.length > 3 ? `${'*'.repeat(digits.length - 3)}${digits.slice(-3)}` : '***';
}

/**
 * Order as shown on the public tracking page.
 * Order codes are sequential (WEB-2026-00001, 00002...), so anyone can guess
 * another customer's code: personal data is masked or left out.
 */
export function toPublicTracking(order) {
  const { requestKey: _requestKey, ...rest } = order;
  return {
    ...rest,
    customerName: maskName(order.customerName),
    customerPhone: maskPhone(order.customerPhone),
    shippingAddress: null,
    reference: null,
  };
}
