import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { HttpError } from '../utils/mappers.js';

/**
 * Validación de número de tarjeta mediante el algoritmo de Luhn.
 */
export function isValidLuhn(rawNumber = '') {
  const digits = String(rawNumber).replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;

  let sum = 0;
  let shouldDouble = false;

  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let digit = Number(digits[i]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }

  return sum % 10 === 0;
}

export function detectCardBrand(rawNumber = '') {
  const digits = String(rawNumber).replace(/\D/g, '');
  if (digits.startsWith('4')) return 'VISA';
  if (/^(5[1-5]|2[2-7])/.test(digits)) return 'MASTERCARD';
  if (/^3[47]/.test(digits)) return 'AMEX';
  return 'TARJETA';
}

export function isExpiryValid(month, year, now = new Date()) {
  const m = Number(month);
  let y = Number(year);
  if (!Number.isInteger(m) || m < 1 || m > 12 || !Number.isInteger(y)) return false;
  if (y < 100) y += 2000;

  const currentYear = now.getUTCFullYear();
  const currentMonth = now.getUTCMonth() + 1;
  return y > currentYear || (y === currentYear && m >= currentMonth);
}

/**
 * Procesador sandbox integrado para demostración y pruebas:
 * - Nunca persiste PAN ni CVV; solo retorna referencia externa y últimos 4 dígitos.
 * - Si los últimos 4 dígitos son '0002', simula rechazo por fondos insuficientes.
 */
async function chargeSandbox({ amount, orderCode, paymentMethod, card, walletOperationCode }) {
  const shortId = crypto.randomBytes(4).toString('hex').toUpperCase();

  if (paymentMethod === 'TARJETA') {
    if (!card) {
      throw new HttpError(400, 'Ingresa los datos de la tarjeta para procesar el pago.');
    }

    const digits = String(card.number || '').replace(/\D/g, '');
    if (!isValidLuhn(digits)) {
      throw new HttpError(400, 'El número de tarjeta no es válido.');
    }
    if (!isExpiryValid(card.expMonth, card.expYear)) {
      throw new HttpError(400, 'La tarjeta está vencida o la fecha es inválida.');
    }
    if (!/^\d{3,4}$/.test(String(card.cvv || '').trim())) {
      throw new HttpError(400, 'El código de seguridad (CVV) debe tener 3 o 4 dígitos.');
    }

    const last4 = digits.slice(-4);
    const brand = detectCardBrand(digits);

    if (last4 === '0002') {
      return {
        approved: false,
        status: 'REJECTED',
        provider: 'sandbox',
        externalReference: `SBX-REJ-${shortId}`,
        brand,
        last4,
        message: 'Pago rechazado por el emisor de la tarjeta (fondos insuficientes).',
      };
    }

    return {
      approved: true,
      status: 'VERIFIED',
      provider: 'sandbox',
      externalReference: `SBX-${brand}-${shortId}`,
      brand,
      last4,
      amount,
      orderCode,
      message: 'Pago aprobado por la pasarela.',
    };
  }

  if (paymentMethod === 'YAPE' || paymentMethod === 'PLIN') {
    const cleanCode = String(walletOperationCode || '').trim();
    if (!cleanCode) {
      return {
        approved: false,
        status: 'PENDING',
        provider: 'sandbox',
        externalReference: null,
        message: 'Pedido registrado con pago pendiente de verificación por WhatsApp.',
      };
    }

    return {
      approved: true,
      status: 'PENDING',
      provider: 'sandbox',
      externalReference: `${paymentMethod}-${cleanCode.slice(0, 60)}`,
      message: 'Código de operación registrado; quedará en verificación por el equipo.',
    };
  }

  return {
    approved: false,
    status: 'PENDING',
    provider: 'sandbox',
    externalReference: null,
    message: 'Pago en efectivo a coordinar al momento de la entrega.',
  };
}

/**
 * Adaptador para Culqi (Perú) cuando PAYMENT_GATEWAY_PROVIDER=culqi y hay llave secreta.
 * Recibe un token generado en frontend (source_id) y ejecuta POST /v2/charges.
 */
async function chargeCulqi({ amount, orderCode, customerEmail, token }) {
  if (!env.paymentGatewaySecretKey) {
    throw new HttpError(500, 'La pasarela Culqi no tiene configurada PAYMENT_GATEWAY_SECRET_KEY.');
  }
  if (!token) {
    throw new HttpError(400, 'Falta el token de tarjeta generado por Culqi.');
  }

  const response = await fetch('https://api.culqi.com/v2/charges', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.paymentGatewaySecretKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: Math.round(Number(amount) * 100),
      currency_code: 'PEN',
      email: customerEmail || 'cliente@tiendaprisma.pe',
      source_id: token,
      description: `Pedido ${orderCode} — Tienda Prisma`,
    }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.object === 'error') {
    return {
      approved: false,
      status: 'REJECTED',
      provider: 'culqi',
      externalReference: data.id || null,
      message: data.user_message || data.merchant_message || 'La pasarela rechazó el cobro.',
    };
  }

  return {
    approved: true,
    status: 'VERIFIED',
    provider: 'culqi',
    externalReference: data.id,
    brand: data.source?.iin?.card_brand || 'TARJETA',
    last4: data.source?.card_number?.slice(-4) || null,
    message: 'Pago aprobado con Culqi.',
  };
}

export function getGatewayPublicConfig() {
  const provider = env.paymentGatewayProvider;
  return {
    provider,
    mode: provider === 'sandbox' ? 'SANDBOX' : 'LIVE',
    publicKey: env.paymentGatewayPublicKey || null,
    supportedMethods: ['YAPE', 'PLIN', 'TARJETA', 'EFECTIVO'],
    instantCardApproval: true,
  };
}

export async function processGatewayPayment(params) {
  const provider = env.paymentGatewayProvider;

  if (provider === 'culqi' && params.paymentMethod === 'TARJETA') {
    return chargeCulqi(params);
  }

  return chargeSandbox(params);
}
