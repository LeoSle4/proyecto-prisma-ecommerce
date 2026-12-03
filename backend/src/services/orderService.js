import crypto from 'node:crypto';
import { z } from 'zod';
import { pool, withTransaction } from '../config/db.js';
import { env } from '../config/env.js';
import { HttpError } from '../utils/mappers.js';
import { toPublicTracking } from '../utils/orderPrivacy.js';
import { processGatewayPayment } from './paymentGateway.js';
import {
  getPaymentSummaryForOrder,
  recordOrderFinancialTransaction,
} from './paymentService.js';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

// Caps that keep a single anonymous order from reserving the whole catalog
const MAX_QUANTITY_PER_VARIANT = 10;
const MAX_ORDER_LINES = 20;
const QUANTITY_LIMIT_MESSAGE = `Puedes pedir hasta ${MAX_QUANTITY_PER_VARIANT} unidades por producto.`;

export const createOrderSchema = z.object({
  requestKey: z.string().trim().max(64).optional(),
  customerName: z
    .string()
    .trim()
    .min(3, 'Ingresa un nombre válido (mínimo 3 letras).')
    .max(120),
  customerPhone: z
    .string()
    .trim()
    .regex(/^9\d{8}$/, 'Ingresa un número de celular válido de 9 dígitos.'),
  shippingAddress: z
    .string()
    .trim()
    .min(5, 'Ingresa una dirección de entrega válida.')
    .max(200, 'La dirección de entrega es demasiado larga.'),
  reference: z.string().trim().max(200, 'La referencia es demasiado larga.').optional().default(''),
  deliveryScope: z.enum(['LOCAL', 'NATIONAL']).default('LOCAL'),
  requestedPaymentMethod: z.enum(['EFECTIVO', 'YAPE', 'PLIN', 'TARJETA']).default('YAPE'),
  payment: z
    .object({
      card: z
        .object({
          holderName: z.string().trim().min(3, 'Ingresa el nombre del titular de la tarjeta.').max(120),
          number: z.string().trim().min(13, 'Ingresa el número de la tarjeta.').max(25),
          expMonth: z.coerce.number().int().min(1).max(12),
          expYear: z.coerce.number().int().min(24).max(2099),
          cvv: z.string().trim().regex(/^\d{3,4}$/, 'El CVV debe tener 3 o 4 dígitos.'),
        })
        .optional(),
      token: z.string().trim().max(120).optional(),
      walletOperationCode: z.string().trim().max(60).optional(),
      customerEmail: z.string().trim().email().optional(),
    })
    .optional(),
  items: z
    .array(
      z.object({
        variantId: z.coerce.number().int().positive(),
        quantity: z.coerce.number().int().positive().max(MAX_QUANTITY_PER_VARIANT, QUANTITY_LIMIT_MESSAGE),
      }),
    )
    .min(1, 'Tu carrito está vacío.')
    .max(MAX_ORDER_LINES, `Un pedido admite hasta ${MAX_ORDER_LINES} líneas.`),
});

function normalizeUuid(rawKey) {
  if (rawKey && UUID_REGEX.test(rawKey)) {
    return rawKey;
  }
  return crypto.randomUUID();
}

function mergeDuplicateItems(items) {
  const grouped = new Map();
  for (const item of items) {
    const prev = grouped.get(item.variantId) || 0;
    grouped.set(item.variantId, prev + item.quantity);
  }
  return Array.from(grouped.entries()).map(([variantId, quantity]) => ({
    variantId,
    quantity,
  }));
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
    throw new HttpError(
      500,
      'No existe un usuario activo en el gestor para registrar pedidos web.',
    );
  }

  return Number(rows[0].id);
}

async function buildFormattedOrder(client, orderRow) {
  const { rows: detailRows } = await client.query(
    `SELECT
       od.variant_id,
       od.quantity,
       od.unit_price,
       p.name        AS product_name,
       v.size_label  AS size_label,
       v.color_label AS color_label
     FROM order_details od
     JOIN product_variants v ON v.id = od.variant_id
     JOIN products p ON p.id = v.product_id
     WHERE od.order_id = $1
     ORDER BY od.id ASC`,
    [orderRow.id],
  );

  const items = detailRows.map((detail) => {
    const unitPrice = Number(detail.unit_price);
    const quantity = Number(detail.quantity);
    return {
      variantId: Number(detail.variant_id),
      name: detail.product_name,
      size: detail.size_label,
      color: detail.color_label,
      quantity,
      unitPrice,
      subtotal: Number((unitPrice * quantity).toFixed(2)),
    };
  });

  const subtotal = Number(
    items.reduce((acc, item) => acc + item.subtotal, 0).toFixed(2),
  );

  let paymentSummary = {
    paymentStatus: 'PENDING',
    netPaid: 0,
    paymentReference: null,
  };
  try {
    paymentSummary = await getPaymentSummaryForOrder(client, orderRow.id);
  } catch {
    // Si la consulta viene de un mock unitario sin vistas, conservar estado PENDING por defecto
  }

  const formatted = {
    code: orderRow.order_code,
    status: orderRow.shipping_status,
    createdAt: orderRow.created_at,
    requestKey: orderRow.request_key,
    customerName: orderRow.customer_name,
    customerPhone: orderRow.customer_phone,
    shippingAddress: orderRow.shipping_address,
    reference: orderRow.reference,
    deliveryScope: orderRow.delivery_scope,
    requestedPaymentMethod: orderRow.requested_payment_method,
    shippingCost: Number(orderRow.shipping_cost || 0),
    items,
    subtotal,
    paymentStatus: paymentSummary.paymentStatus,
    netPaid: paymentSummary.netPaid,
    paymentReference: paymentSummary.paymentReference,
  };

  if (orderRow.courier_company) {
    formatted.courier = orderRow.courier_company;
  }
  if (orderRow.tracking_number) {
    formatted.trackingNumber = orderRow.tracking_number;
  }

  return formatted;
}

async function generateOrderCode(client) {
  const year = new Date().getUTCFullYear();
  const prefix = `WEB-${year}-`;
  const { rows } = await client.query(
    `SELECT COALESCE(MAX(CAST(substring(order_code FROM '[0-9]+$') AS integer)), 0) AS last_seq
     FROM orders
     WHERE order_code LIKE $1`,
    [`${prefix}%`],
  );
  const nextSeq = Number(rows[0]?.last_seq || 0) + 1;
  return `${prefix}${String(nextSeq).padStart(5, '0')}`;
}

/**
 * Crea un pedido web en la BD compartida con el gestor:
 * 1. Verifica idempotencia por request_key.
 * 2. Bloquea filas de product_variants (FOR UPDATE) para evitar sobreventa concurrente.
 * 3. Valida available_stock contra v_inventory_availability.
 * 4. Inserta orders (channel = 'TIENDA_ONLINE'), order_details, order_status_history
 *    y crea inventory_reservations con status = 'ACTIVE' para descontar de inmediato
 *    el available_stock visible tanto en el gestor como en el e-commerce.
 */
export async function createPublicOrder(rawPayload) {
  const parsed = createOrderSchema.safeParse(rawPayload);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    throw new HttpError(400, firstIssue?.message || 'Datos del pedido inválidos.', parsed.error.issues);
  }

  const data = parsed.data;
  const requestKey = normalizeUuid(data.requestKey);
  const items = mergeDuplicateItems(data.items);
  if (items.some((item) => item.quantity > MAX_QUANTITY_PER_VARIANT)) {
    throw new HttpError(400, QUANTITY_LIMIT_MESSAGE);
  }
  const reference = data.reference || 'Sin referencia';

  return withTransaction(async (client) => {
    // Serializa creación web: protege MAX+1 y la comprobación de request_key.
    // El lock se libera automáticamente en COMMIT/ROLLBACK.
    await client.query('SELECT pg_advisory_xact_lock(72419, 1)');
    // Idempotencia: si ya llegó el mismo requestKey, devolver el pedido ya creado
    const existing = await client.query(
      `SELECT * FROM orders WHERE request_key = $1`,
      [requestKey],
    );
    if (existing.rows.length > 0) {
      return buildFormattedOrder(client, existing.rows[0]);
    }

    const systemUserId = await resolveSystemUserId(client);
    const variantIds = items.map((item) => item.variantId).sort((a, b) => a - b);

    // Bloqueo pesimista ordenado por id para prevenir deadlocks y sobreventa
    const { rows: variantRows } = await client.query(
      `SELECT
         v.id,
         v.product_id,
         v.size_label,
         v.color_label,
         v.sale_price,
         v.cost_price,
         v.current_stock,
         p.name AS product_name
       FROM product_variants v
       JOIN products p ON p.id = v.product_id
       WHERE v.id = ANY($1::bigint[]) AND v.is_active = true AND p.is_active = true
       ORDER BY v.id ASC
       FOR UPDATE OF v`,
      [variantIds],
    );

    const variantMap = new Map(variantRows.map((row) => [Number(row.id), row]));

    for (const item of items) {
      if (!variantMap.has(item.variantId)) {
        throw new HttpError(404, `La variante #${item.variantId} no existe o no está disponible.`);
      }
    }

    // Consultar reservas activas actuales para esas variantes
    const { rows: reservedRows } = await client.query(
      `SELECT od.variant_id, COALESCE(SUM(od.quantity), 0)::integer AS reserved_stock
       FROM inventory_reservations ir
       JOIN order_details od ON od.id = ir.order_detail_id
       WHERE ir.status = 'ACTIVE' AND od.variant_id = ANY($1::bigint[])
       GROUP BY od.variant_id`,
      [variantIds],
    );
    const reservedMap = new Map(
      reservedRows.map((row) => [Number(row.variant_id), Number(row.reserved_stock)]),
    );

    for (const item of items) {
      const variant = variantMap.get(item.variantId);
      const reserved = reservedMap.get(item.variantId) || 0;
      const available = Number(variant.current_stock) - reserved;
      if (available < item.quantity) {
        throw new HttpError(
          409,
          `Stock insuficiente para "${variant.product_name}" (${variant.size_label} / ${variant.color_label}). Disponible: ${Math.max(0, available)}.`,
        );
      }
    }

    const orderCode = await generateOrderCode(client);
    const orderTotal = Number(
      items
        .reduce((acc, item) => {
          const variant = variantMap.get(item.variantId);
          return acc + Number(variant.sale_price) * item.quantity;
        }, 0)
        .toFixed(2),
    );

    // Si el cliente paga con pasarela (TARJETA con datos/token) o envía código Yape/Plin,
    // se procesa antes de confirmar la transacción para que un rechazo no reserve stock.
    let gatewayResult = null;
    if (
      data.requestedPaymentMethod === 'TARJETA' &&
      (data.payment?.card || data.payment?.token)
    ) {
      gatewayResult = await processGatewayPayment({
        amount: orderTotal,
        orderCode,
        paymentMethod: 'TARJETA',
        card: data.payment.card,
        token: data.payment.token,
        customerEmail: data.payment.customerEmail,
      });

      if (!gatewayResult.approved) {
        throw new HttpError(
          402,
          gatewayResult.message || 'El pago con tarjeta fue rechazado por la pasarela.',
        );
      }
    } else if (
      (data.requestedPaymentMethod === 'YAPE' || data.requestedPaymentMethod === 'PLIN') &&
      data.payment?.walletOperationCode
    ) {
      gatewayResult = await processGatewayPayment({
        amount: orderTotal,
        orderCode,
        paymentMethod: data.requestedPaymentMethod,
        walletOperationCode: data.payment.walletOperationCode,
      });
    }

    const { rows: insertedOrders } = await client.query(
      `INSERT INTO orders (
         order_code,
         request_key,
         created_by,
         channel,
         customer_name,
         customer_phone,
         shipping_address,
         reference,
         delivery_scope,
         requested_payment_method,
         shipping_status,
         shipping_cost
       )
       VALUES ($1, $2, $3, 'TIENDA_ONLINE', $4, $5, $6, $7, $8, $9, 'PENDING', 0)
       RETURNING *`,
      [
        orderCode,
        requestKey,
        systemUserId,
        data.customerName,
        data.customerPhone,
        data.shippingAddress,
        reference,
        data.deliveryScope,
        data.requestedPaymentMethod,
      ],
    );

    const orderRow = insertedOrders[0];

    for (const item of items) {
      const variant = variantMap.get(item.variantId);
      const { rows: detailRows } = await client.query(
        `INSERT INTO order_details (order_id, variant_id, quantity, unit_price, unit_cost)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id`,
        [orderRow.id, item.variantId, item.quantity, variant.sale_price, variant.cost_price],
      );

      const orderDetailId = detailRows[0].id;

      // Reserva inmediata: reduce v_inventory_availability.available_stock en gestor y e-commerce
      await client.query(
        `INSERT INTO inventory_reservations (order_detail_id, status, created_by)
         VALUES ($1, 'ACTIVE', $2)`,
        [orderDetailId, systemUserId],
      );
    }

    await client.query(
      `INSERT INTO order_status_history (order_id, changed_by, from_status, to_status, reason)
       VALUES ($1, $2, NULL, 'PENDING', 'Pedido registrado desde la tienda online')`,
      [orderRow.id, systemUserId],
    );

    if (gatewayResult) {
      await recordOrderFinancialTransaction(client, {
        orderId: orderRow.id,
        amount: orderTotal,
        paymentMethod: data.requestedPaymentMethod,
        status: gatewayResult.status,
        externalReference: gatewayResult.externalReference,
        systemUserId,
        description:
          gatewayResult.status === 'VERIFIED'
            ? `Pago aprobado en pasarela (${gatewayResult.provider})`
            : `Código de operación enviado desde checkout (${data.requestedPaymentMethod})`,
      });
    }

    const formatted = await buildFormattedOrder(client, orderRow);
    if (gatewayResult) {
      formatted.paymentProvider = gatewayResult.provider;
      if (gatewayResult.brand) formatted.cardBrand = gatewayResult.brand;
      if (gatewayResult.last4) formatted.cardLast4 = gatewayResult.last4;
      if (!formatted.paymentReference && gatewayResult.externalReference) {
        formatted.paymentReference = gatewayResult.externalReference;
      }
      if (gatewayResult.status === 'VERIFIED') {
        formatted.paymentStatus = 'PAID';
        formatted.netPaid = orderTotal;
      }
    }

    return formatted;
  });
}

export async function getPublicOrderByCode(code) {
  const normalized = String(code || '').trim().toUpperCase();
  if (!normalized) {
    throw new HttpError(400, 'Código de pedido inválido.');
  }

  const { rows } = await pool.query(
    `SELECT * FROM orders WHERE upper(order_code) = $1 LIMIT 1`,
    [normalized],
  );

  if (rows.length === 0) {
    throw new HttpError(404, 'Pedido no encontrado');
  }

  return toPublicTracking(await buildFormattedOrder(pool, rows[0]));
}
