import crypto from 'node:crypto';
import { z } from 'zod';
import { pool, withTransaction } from '../config/db.js';
import { env } from '../config/env.js';
import { HttpError } from '../utils/mappers.js';
import { toPublicTracking } from '../utils/orderPrivacy.js';
import { getGatewayPublicConfig, processGatewayPayment } from './paymentGateway.js';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const cardInputSchema = z.object({
  holderName: z.string().trim().min(3, 'Ingresa el nombre del titular de la tarjeta.').max(120),
  number: z.string().trim().min(13, 'Ingresa el número completo de la tarjeta.').max(25),
  expMonth: z.coerce.number().int().min(1).max(12),
  expYear: z.coerce.number().int().min(24).max(2099),
  cvv: z.string().trim().regex(/^\d{3,4}$/, 'El CVV debe tener 3 o 4 dígitos.'),
});

export const processOrderPaymentSchema = z.object({
  requestKey: z.string().trim().max(64).optional(),
  paymentMethod: z.enum(['YAPE', 'PLIN', 'TARJETA', 'EFECTIVO']),
  card: cardInputSchema.optional(),
  token: z.string().trim().max(120).optional(),
  walletOperationCode: z.string().trim().max(60).optional(),
  customerEmail: z.string().trim().email().optional(),
});

function normalizeUuid(rawKey) {
  if (rawKey && UUID_REGEX.test(rawKey)) {
    return rawKey;
  }
  return crypto.randomUUID();
}

async function resolveSystemUserId(client) {
  if (env.systemUserId) {
    const { rows } = await client.query(
      `SELECT id FROM users WHERE id = $1 AND is_active = true`,
      [env.systemUserId],
    );
    if (rows.length > 0) return Number(rows[0].id);
  }

  const { rows } = await client.query(
    `SELECT id
     FROM users
     WHERE is_active = true
     ORDER BY CASE WHEN lower(username) = 'admin' THEN 0 ELSE 1 END, id ASC
     LIMIT 1`,
  );

  if (rows.length === 0) {
    throw new HttpError(500, 'No existe un usuario activo en el gestor para registrar pagos.');
  }

  return Number(rows[0].id);
}

/**
 * Registra una transacción financiera de ingreso (`IN`) vinculada a `orders.id`
 * respetando todos los constraints de `financial_transactions` del gestor.
 */
export async function recordOrderFinancialTransaction(
  client,
  {
    orderId,
    amount,
    paymentMethod,
    status,
    externalReference,
    systemUserId,
    requestKey,
    description,
  },
) {
  // En la BD del gestor, pagos EFECTIVO VERIFIED exigen cash_register_id y cash_given.
  // Para ventas web sin caja física, EFECTIVO nunca se inserta como VERIFIED desde el e-commerce.
  if (paymentMethod === 'EFECTIVO') {
    return null;
  }

  const txKey = normalizeUuid(requestKey);
  const existing = await client.query(
    `SELECT id, status, payment_method, amount, external_reference, created_at, verified_at
     FROM financial_transactions
     WHERE request_key = $1`,
    [txKey],
  );
  if (existing.rows.length > 0) {
    return existing.rows[0];
  }

  const verifiedBy = status === 'VERIFIED' ? systemUserId : null;
  const verifiedAt = status === 'VERIFIED' ? new Date().toISOString() : null;
  const cleanRef = externalReference && String(externalReference).trim() !== ''
    ? String(externalReference).trim().slice(0, 100)
    : null;

  const { rows } = await client.query(
    `INSERT INTO financial_transactions (
       request_key,
       order_id,
       recorded_by,
       verified_by,
       transaction_type,
       amount,
       payment_method,
       status,
       external_reference,
       description,
       verified_at
     )
     VALUES ($1, $2, $3, $4, 'IN', $5, $6, $7, $8, $9, $10)
     RETURNING id, status, payment_method, amount, external_reference, created_at, verified_at`,
    [
      txKey,
      orderId,
      systemUserId,
      verifiedBy,
      Number(amount).toFixed(2),
      paymentMethod,
      status,
      cleanRef,
      description || null,
      verifiedAt,
    ],
  );

  return rows[0];
}

export async function getPaymentSummaryForOrder(client, orderId) {
  const { rows } = await client.query(
    `SELECT
       ps.payment_status,
       ps.net_paid,
       ps.total_order,
       (
         SELECT ft.external_reference
         FROM financial_transactions ft
         WHERE ft.order_id = $1 AND ft.external_reference IS NOT NULL
         ORDER BY ft.created_at DESC, ft.id DESC
         LIMIT 1
       ) AS last_reference,
       (
         SELECT ft.status
         FROM financial_transactions ft
         WHERE ft.order_id = $1
         ORDER BY ft.created_at DESC, ft.id DESC
         LIMIT 1
       ) AS last_tx_status
     FROM v_order_payment_status ps
     WHERE ps.order_id = $1`,
    [orderId],
  );

  if (rows.length === 0) {
    return {
      paymentStatus: 'PENDING',
      netPaid: 0,
      paymentReference: null,
    };
  }

  const row = rows[0];
  return {
    paymentStatus: row.payment_status || 'PENDING',
    netPaid: Number(row.net_paid || 0),
    paymentReference: row.last_reference || null,
    lastTransactionStatus: row.last_tx_status || null,
  };
}

/**
 * Permite procesar o completar el pago de un pedido ya existente por su código.
 */
export async function payExistingPublicOrder(orderCode, rawPayload) {
  const parsed = processOrderPaymentSchema.safeParse(rawPayload);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    throw new HttpError(400, firstIssue?.message || 'Datos de pago inválidos.', parsed.error.issues);
  }

  const normalizedCode = String(orderCode || '').trim().toUpperCase();
  if (!normalizedCode) {
    throw new HttpError(400, 'Código de pedido inválido.');
  }

  const data = parsed.data;

  // Primero consultamos el pedido y su monto real en servidor (nunca confiamos en monto del cliente)
  const { rows: orderRows } = await pool.query(
    `SELECT o.*, t.total_order, ps.payment_status
     FROM orders o
     JOIN v_order_totals t ON t.order_id = o.id
     JOIN v_order_payment_status ps ON ps.order_id = o.id
     WHERE upper(o.order_code) = $1
     LIMIT 1`,
    [normalizedCode],
  );

  if (orderRows.length === 0) {
    throw new HttpError(404, 'Pedido no encontrado');
  }

  const orderRow = orderRows[0];
  if (orderRow.shipping_status === 'CANCELLED') {
    throw new HttpError(409, 'No se puede pagar un pedido cancelado.');
  }
  if (orderRow.payment_status === 'PAID') {
    throw new HttpError(409, 'Este pedido ya figura como pagado.');
  }

  const amount = Number(orderRow.total_order);
  const gatewayResult = await processGatewayPayment({
    amount,
    orderCode: orderRow.order_code,
    paymentMethod: data.paymentMethod,
    card: data.card,
    token: data.token,
    walletOperationCode: data.walletOperationCode,
    customerEmail: data.customerEmail,
  });

  if (data.paymentMethod === 'TARJETA' && !gatewayResult.approved) {
    await withTransaction(async (client) => {
      const systemUserId = await resolveSystemUserId(client);
      await recordOrderFinancialTransaction(client, {
        orderId: orderRow.id,
        amount,
        paymentMethod: 'TARJETA',
        status: 'REJECTED',
        externalReference: gatewayResult.externalReference,
        systemUserId,
        requestKey: data.requestKey,
        description: `Intento rechazado (${gatewayResult.provider}): ${gatewayResult.message}`,
      });
    });

    throw new HttpError(402, gatewayResult.message || 'El pago fue rechazado por la pasarela.');
  }

  const summary = await withTransaction(async (client) => {
    const systemUserId = await resolveSystemUserId(client);
    await recordOrderFinancialTransaction(client, {
      orderId: orderRow.id,
      amount,
      paymentMethod: data.paymentMethod,
      status: gatewayResult.status,
      externalReference: gatewayResult.externalReference,
      systemUserId,
      requestKey: data.requestKey,
      description: `Cobro e-commerce (${gatewayResult.provider})`,
    });

    return getPaymentSummaryForOrder(client, orderRow.id);
  });

  return {
    orderCode: orderRow.order_code,
    provider: gatewayResult.provider,
    approved: gatewayResult.approved,
    message: gatewayResult.message,
    ...summary,
    tracking: toPublicTracking({
      code: orderRow.order_code,
      status: orderRow.shipping_status,
      customerName: orderRow.customer_name,
      customerPhone: orderRow.customer_phone,
      ...summary,
    }),
  };
}

export { getGatewayPublicConfig };
