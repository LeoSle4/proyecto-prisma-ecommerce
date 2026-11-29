import { Router } from 'express';
import { createPublicOrder, getPublicOrderByCode } from '../services/orderService.js';

export const orderRouter = Router();

orderRouter.post('/', async (req, res, next) => {
  try {
    const created = await createPublicOrder(req.body);
    res.status(201).json(created);
  } catch (error) {
    next(error);
  }
});

orderRouter.get('/:code', async (req, res, next) => {
  try {
    const order = await getPublicOrderByCode(req.params.code);
    res.json(order);
  } catch (error) {
    next(error);
  }
});
