import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import { checkDbConnection } from './config/db.js';
import { catalogRouter } from './routes/catalogRoutes.js';
import { orderRouter } from './routes/orderRoutes.js';
import { paymentRouter } from './routes/paymentRoutes.js';
import { HttpError } from './utils/mappers.js';

export function createApp() {
  const app = express();
  app.set('trust proxy', env.trustProxy);

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || env.corsOrigins.includes('*') || env.corsOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(new HttpError(403, 'Origen no permitido por CORS'));
      },
    }),
  );

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', async (_req, res) => {
    try {
      const dbOk = await checkDbConnection();
      res.json({ status: 'ok', database: dbOk ? 'connected' : 'disconnected' });
    } catch (error) {
      res.status(503).json({
        status: 'error',
        database: 'disconnected',
        message: error.message,
      });
    }
  });

  app.use('/api/public/catalog', catalogRouter);
  app.use('/api/public/orders', orderRouter);
  app.use('/api/public/payments', paymentRouter);

  app.use((_req, res) => {
    res.status(404).json({ message: 'Ruta no encontrada' });
  });

  app.use((error, _req, res, _next) => {
    const status = error instanceof HttpError ? error.status : error.status || 500;
    const message =
      status >= 500 && env.nodeEnv === 'production'
        ? 'Error interno del servidor'
        : error.message || 'Error interno del servidor';

    const payload = { message };
    if (error instanceof HttpError && error.details) {
      payload.details = error.details;
    }

    res.status(status).json(payload);
  });

  return app;
}
