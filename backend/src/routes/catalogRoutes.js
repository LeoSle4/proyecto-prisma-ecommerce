import { Router } from 'express';
import {
  getPublicHomeCatalog,
  getPublicProductBySlug,
  listPublicCategories,
  listPublicProducts,
  searchPublicCatalog,
} from '../services/catalogService.js';

export const catalogRouter = Router();

catalogRouter.get('/home', async (req, res, next) => {
  try {
    const homeData = await getPublicHomeCatalog({
      limit: req.query.limit,
    });
    res.json(homeData);
  } catch (error) {
    next(error);
  }
});

catalogRouter.get('/search', async (req, res, next) => {
  try {
    const searchData = await searchPublicCatalog({
      search: req.query.search ?? req.query.q,
      limit: req.query.limit,
    });
    res.json(searchData);
  } catch (error) {
    next(error);
  }
});

catalogRouter.get('/products', async (req, res, next) => {
  try {
    const products = await listPublicProducts({
      line: req.query.line,
      category: req.query.category,
      size: req.query.size,
      search: req.query.search,
      sort: req.query.sort,
      limit: req.query.limit,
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
