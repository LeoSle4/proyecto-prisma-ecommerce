import { Router } from 'express';
import { createPublicOrder, getPublicOrderByCode } from '../services/orderService.js';
import { env } from '../config/env.js';
import { rateLimit } from '../utils/rateLimit.js';

export const orderRouter = Router();

const orderLimiter = rateLimit({
  max: env.orderRateLimitMax,
  windowMs: 10 * 60 * 1000,
  message: 'Demasiados pedidos seguidos. Intenta de nuevo en unos minutos.',
});

// Order codes are sequential, so lookups are limited to slow down enumeration
const lookupLimiter = rateLimit({
  max: env.orderLookupRateLimitMax,
  windowMs: 60 * 1000,
  message: 'Demasiadas consultas seguidas. Intenta de nuevo en un minuto.',
});

orderRouter.post('/', orderLimiter,async (req, res, next) => {
  try {
    const created = await createPublicOrder(req.body);
    res.status(201).json(created);
  } catch (error) {
    next(error);
  }
});

orderRouter.get('/:code', lookupLimiter, async (req, res, next) => {
  try {
    const order = await getPublicOrderByCode(req.params.code);
    res.json(order);
  } catch (error) {
    next(error);
  }
});
