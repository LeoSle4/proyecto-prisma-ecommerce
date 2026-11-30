import { apiClient, simulateNetworkDelay, USE_MOCK } from '../../../core/api/apiClient';
import mockCatalog from './mockCatalog.json';

// Caché en memoria de variantes recibidas desde la API real para que CartContext
// resuelva precios, tallas y stock sin acoplarse a mockCatalog.json cuando VITE_USE_MOCK=false.
const liveVariantCache = new Map();

function indexProductsIntoCache(products) {
  if (!Array.isArray(products)) return;
  for (const product of products) {
    if (!product || !Array.isArray(product.variants)) continue;
    for (const variant of product.variants) {
      liveVariantCache.set(Number(variant.id), {
        variantId: Number(variant.id),
        productId: Number(product.id),
        slug: product.slug,
        name: product.name,
        image: product.images?.[0] || '',
        line: product.line,
        category: product.category,
        size: variant.size,
        color: variant.color,
        salePrice: Number(variant.salePrice),
        availableStock: Number(variant.availableStock),
      });
    }
  }
}

// Carrito inicial de demostración: tallas, precios y cantidades diferentes.
export function getDemoCartItems() {
  return USE_MOCK ? [
    { variantId: 102, quantity: 1 },
    { variantId: 201, quantity: 2 },
    { variantId: 302, quantity: 1 },
  ] : [];
}

function normalizeSearchText(value = '') {
  return String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function matchesSearchQuery(product, rawSearch) {
  const normalizedQuery = normalizeSearchText(rawSearch);
  if (!normalizedQuery) return true;

  const tokens = normalizedQuery.split(' ').filter(Boolean);
  const searchableText = normalizeSearchText(
    [product.name, product.category, product.line, product.description]
      .filter(Boolean)
      .join(' '),
  );

  return tokens.every((token) => searchableText.includes(token));
}

export async function getProducts(filters = {}) {
  if (USE_MOCK) {
    await simulateNetworkDelay();
    let results = [...mockCatalog];

    if (filters.line) {
      const normalizedLine = String(filters.line).toUpperCase();
      results = results.filter((product) => product.line === normalizedLine);
    }

    if (filters.category) {
      results = results.filter(
        (product) =>
          product.category.toLowerCase() === String(filters.category).toLowerCase(),
      );
    }

    if (filters.size) {
      const size = String(filters.size).toLowerCase();
      results = results.filter((product) =>
        product.variants.some((variant) => variant.size.toLowerCase() === size),
      );
    }

    if (filters.search) {
      results = results.filter((product) => matchesSearchQuery(product, filters.search));
    }

    if (filters.sort === 'price-asc' || filters.sort === 'price-desc') {
      const direction = filters.sort === 'price-asc' ? 1 : -1;
      results.sort((first, second) => {
        const firstPrice = Math.min(...first.variants.map((variant) => variant.salePrice));
        const secondPrice = Math.min(...second.variants.map((variant) => variant.salePrice));
        return (firstPrice - secondPrice) * direction;
      });
    } else if (filters.sort === 'newest') {
      results.sort((first, second) => {
        const firstDate = Date.parse(first.createdAt || first.created_at || '');
        const secondDate = Date.parse(second.createdAt || second.created_at || '');

        if (Number.isFinite(firstDate) && Number.isFinite(secondDate)) {
          return secondDate - firstDate;
        }

        return Number(second.id) - Number(first.id);
      });
    }

    if (filters.limit !== undefined && filters.limit !== null && filters.limit !== '') {
      const limit = Number.parseInt(String(filters.limit), 10);
      if (Number.isFinite(limit) && limit > 0) {
        results = results.slice(0, limit);
      }
    }

    return results;
  }

  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== null && value !== '') {
      params.set(key, String(value));
    }
  }
  const query = params.toString();
  const products = await apiClient(`/api/public/catalog/products${query ? `?${query}` : ''}`);
  indexProductsIntoCache(products);
  return products;
}

export async function getProductBySlug(slug) {
  if (USE_MOCK) {
    await simulateNetworkDelay();
    const product = mockCatalog.find((item) => item.slug === slug);
    if (!product) {
      const error = new Error('Producto no encontrado');
      error.status = 404;
      throw error;
    }
    return product;
  }

  const product = await apiClient(`/api/public/catalog/products/${encodeURIComponent(slug)}`);
  indexProductsIntoCache([product]);
  return product;
}

export async function getCategories() {
  if (USE_MOCK) {
    await simulateNetworkDelay();
    const categoryMap = new Map();

    for (const product of mockCatalog) {
      const key = `${product.line}:${product.category}`;
      if (!categoryMap.has(key)) {
        categoryMap.set(key, {
          line: product.line,
          name: product.category,
        });
      }
    }

    return Array.from(categoryMap.values());
  }

  // NOTA: Ruta provisional sujeta a definición del backend público.
  // return apiClient('/api/public/catalog/categories');
  return apiClient('/api/public/catalog/categories');
}

export function findVariantInCatalog(variantId) {
  const numericId = Number(variantId);

  if (!USE_MOCK) {
    return liveVariantCache.get(numericId) || null;
  }

  for (const product of mockCatalog) {
    const variant = product.variants.find((item) => item.id === numericId);
    if (variant) {
      return {
        variantId: variant.id,
        productId: product.id,
        slug: product.slug,
        name: product.name,
        image: product.images?.[0] || '',
        line: product.line,
        category: product.category,
        size: variant.size,
        color: variant.color,
        salePrice: variant.salePrice,
        availableStock: variant.availableStock,
      };
    }
  }
  return null;
}

export const catalogService = {
  getProducts,
  getProductBySlug,
  getCategories,
  findVariantInCatalog,
};
