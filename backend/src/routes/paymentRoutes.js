import { Router } from 'express';
import { getGatewayPublicConfig, payExistingPublicOrder } from '../services/paymentService.js';
import { env } from '../config/env.js';
import { rateLimit } from '../utils/rateLimit.js';

export const paymentRouter = Router();

const paymentLimiter = rateLimit({
  max: env.orderRateLimitMax,
  windowMs: 10 * 60 * 1000,
  message: 'Demasiados intentos de pago seguidos. Intenta de nuevo en unos minutos.',
});

paymentRouter.get('/config', (_req, res) => {
  res.json(getGatewayPublicConfig());
});

paymentRouter.post('/orders/:code', paymentLimiter, async (req, res, next) => {
  try {
    const result = await payExistingPublicOrder(req.params.code, req.body);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
});
