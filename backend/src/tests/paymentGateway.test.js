import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  detectCardBrand,
  getGatewayPublicConfig,
  isExpiryValid,
  isValidLuhn,
  processGatewayPayment,
} from '../services/paymentGateway.js';
import { processOrderPaymentSchema } from '../services/paymentService.js';

describe('pasarela de pago (paymentGateway)', () => {
  it('valida números de tarjeta con algoritmo de Luhn y detecta marca', () => {
    assert.equal(isValidLuhn('4532 0151 1283 0366'), true);
    assert.equal(isValidLuhn('4532 0151 1283 0367'), false);
    assert.equal(isValidLuhn('1234'), false);

    assert.equal(detectCardBrand('4532015112830366'), 'VISA');
    assert.equal(detectCardBrand('5105105105105100'), 'MASTERCARD');
    assert.equal(detectCardBrand('378282246310005'), 'AMEX');
  });

  it('valida fecha de vencimiento correctamente', () => {
    const fixedNow = new Date('2026-12-03T12:00:00Z');
    assert.equal(isExpiryValid(12, 2026, fixedNow), true);
    assert.equal(isExpiryValid(11, 2026, fixedNow), false);
    assert.equal(isExpiryValid(1, 2028, fixedNow), true);
    assert.equal(isExpiryValid(13, 2028, fixedNow), false);
  });

  it('aprueba un pago con tarjeta válida en modo sandbox', async () => {
    const result = await processGatewayPayment({
      amount: 119.8,
      orderCode: 'WEB-2026-00010',
      paymentMethod: 'TARJETA',
      card: {
        holderName: 'Ana Pérez',
        number: '4532015112830366',
        expMonth: 12,
        expYear: 2028,
        cvv: '123',
      },
    });

    assert.equal(result.approved, true);
    assert.equal(result.status, 'VERIFIED');
    assert.equal(result.provider, 'sandbox');
    assert.equal(result.brand, 'VISA');
    assert.equal(result.last4, '0366');
    assert.match(result.externalReference, /^SBX-VISA-/);
  });

  it('rechaza una tarjeta terminada en 0002 (simulación de fondos insuficientes)', async () => {
    // 4000000000000002 cumple Luhn y termina en 0002
    const result = await processGatewayPayment({
      amount: 59.9,
      orderCode: 'WEB-2026-00011',
      paymentMethod: 'TARJETA',
      card: {
        holderName: 'Ana Pérez',
        number: '4000000000000002',
        expMonth: 12,
        expYear: 2028,
        cvv: '456',
      },
    });

    assert.equal(result.approved, false);
    assert.equal(result.status, 'REJECTED');
    assert.match(result.externalReference, /^SBX-REJ-/);
  });

  it('registra código de operación Yape/Plin como PENDING con referencia externa', async () => {
    const result = await processGatewayPayment({
      amount: 59.9,
      orderCode: 'WEB-2026-00012',
      paymentMethod: 'YAPE',
      walletOperationCode: '0482913',
    });

    assert.equal(result.approved, true);
    assert.equal(result.status, 'PENDING');
    assert.equal(result.externalReference, 'YAPE-0482913');
  });

  it('expone configuración pública sin revelar secretos', () => {
    const config = getGatewayPublicConfig();
    assert.equal(config.provider, 'sandbox');
    assert.equal(config.mode, 'SANDBOX');
    assert.equal('secretKey' in config, false);
    assert.ok(config.supportedMethods.includes('TARJETA'));
  });

  it('valida el payload del endpoint de pago posterior', () => {
    const valid = processOrderPaymentSchema.safeParse({
      paymentMethod: 'YAPE',
      walletOperationCode: '998877',
    });
    assert.equal(valid.success, true);

    const invalid = processOrderPaymentSchema.safeParse({
      paymentMethod: 'CRIPTO',
    });
    assert.equal(invalid.success, false);
  });
});
