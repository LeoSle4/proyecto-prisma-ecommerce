import { Router } from 'express';
import {
  getPublicProductBySlug,
  listPublicCategories,
  listPublicProducts,
} from '../services/catalogService.js';

export const catalogRouter = Router();

catalogRouter.get('/products', async (req, res, next) => {
  try {
    const products = await listPublicProducts({
      line: req.query.line,
      category: req.query.category,
      size: req.query.size,
      search: req.query.search,
      sort: req.query.sort,
    });
    res.json(products);
  } catch (error) {
    next(error);
  }
});

catalogRouter.get('/products/:slug', async (req, res, next) => {
  try {
    const product = await getPublicProductBySlug(req.params.slug);
    res.json(product);
  } catch (error) {
    next(error);
  }
});

catalogRouter.get('/categories', async (_req, res, next) => {
  try {
    const categories = await listPublicCategories();
    res.json(categories);
  } catch (error) {
    next(error);
  }
});
