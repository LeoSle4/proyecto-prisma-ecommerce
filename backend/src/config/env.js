import 'dotenv/config';

const rawCors = process.env.CORS_ORIGIN || 'http://localhost:5173,http://localhost:8080';

function parseBoolean(value, fallback = false) {
  if (value === undefined || value === '') return fallback;
  return String(value).toLowerCase() === 'true';
}

function resolveSsl(databaseUrl, explicitFlag) {
  if (explicitFlag !== undefined && explicitFlag !== '') {
    return parseBoolean(explicitFlag, false);
  }
  return Boolean(databaseUrl && /sslmode=(require|verify-ca|verify-full)/i.test(databaseUrl));
}

const databaseUrl = process.env.DATABASE_URL || '';

export const env = {
  port: Number(process.env.PORT) || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  databaseUrl,
  dbSsl: resolveSsl(databaseUrl, process.env.DB_SSL),
  corsOrigins: rawCors
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  orderRateLimitMax: Number(process.env.ORDER_RATE_LIMIT_MAX) || 10,
  orderLookupRateLimitMax: Number(process.env.ORDER_LOOKUP_RATE_LIMIT_MAX) || 30,
  // Number of reverse proxies in front of the app, used to read the client IP
  trustProxy: Number(process.env.TRUST_PROXY) || 0,
  systemUserId: process.env.ECOMMERCE_SYSTEM_USER_ID
    ? Number(process.env.ECOMMERCE_SYSTEM_USER_ID)
    : null,
  paymentGatewayProvider: (process.env.PAYMENT_GATEWAY_PROVIDER || 'sandbox').toLowerCase(),
  paymentGatewaySecretKey: process.env.PAYMENT_GATEWAY_SECRET_KEY || '',
  paymentGatewayPublicKey: process.env.PAYMENT_GATEWAY_PUBLIC_KEY || '',
};
