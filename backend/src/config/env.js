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
  systemUserId: process.env.ECOMMERCE_SYSTEM_USER_ID
    ? Number(process.env.ECOMMERCE_SYSTEM_USER_ID)
    : null,
};
