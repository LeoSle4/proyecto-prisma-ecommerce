import { pool } from '../config/db.js';
import {
  buildProductSlug,
  extractProductIdFromSlug,
  HttpError,
  mapCategoryToLine,
  matchesProductSearch,
  normalizeLineFilter,
  parsePositiveLimit,
  PUBLIC_STORE_LINES,
  slugifyText,
} from '../utils/mappers.js';

const BASE_CATALOG_QUERY = `
  SELECT
    p.id              AS product_id,
    p.name            AS product_name,
    p.description     AS product_description,
    p.image_url       AS product_image_url,
    p.created_at      AS product_created_at,
    c.id              AS category_id,
    c.name            AS category_name,
    v.id              AS variant_id,
    v.size_label      AS size_label,
    v.color_label     AS color_label,
    v.sale_price      AS sale_price,
    COALESCE(va.available_stock, v.current_stock, 0) AS available_stock
  FROM products p
  JOIN categories c
    ON c.id = p.category_id AND c.is_active = true
  JOIN product_variants v
    ON v.product_id = p.id AND v.is_active = true
  LEFT JOIN v_inventory_availability va
    ON va.variant_id = v.id
  WHERE p.is_active = true
`;

export function groupRowsIntoProducts(rows) {
  const map = new Map();

  for (const row of rows) {
    const productId = Number(row.product_id);
    if (!map.has(productId)) {
      const line = mapCategoryToLine(row.category_name, row.product_name);
      map.set(productId, {
        id: productId,
        slug: buildProductSlug(productId, row.product_name),
        name: row.product_name,
        line,
        category: row.category_name,
        description: row.product_description || '',
        images: row.product_image_url ? [row.product_image_url] : [],
        createdAt: row.product_created_at,
        variants: [],
      });
    }

    const availableStock = Math.max(0, Number(row.available_stock) || 0);
    map.get(productId).variants.push({
      id: Number(row.variant_id),
      size: row.size_label,
      color: row.color_label,
      salePrice: Number(row.sale_price),
      availableStock,
    });
  }

  return Array.from(map.values());
}

export async function listPublicProducts(filters = {}) {
  const { rows } = await pool.query(
    `${BASE_CATALOG_QUERY} ORDER BY p.created_at DESC, p.id DESC, v.id ASC`,
  );
  let products = groupRowsIntoProducts(rows);

  const lineFilter = normalizeLineFilter(filters.line);
  if (lineFilter) {
    products = products.filter((product) => product.line === lineFilter);
  }

  if (filters.category) {
    const targetCategory = String(filters.category).trim().toLowerCase();
    products = products.filter(
      (product) => product.category.toLowerCase() === targetCategory,
    );
  }

  if (filters.size) {
    const targetSize = String(filters.size).trim().toLowerCase();
    products = products.filter((product) =>
      product.variants.some((variant) => variant.size.toLowerCase() === targetSize),
    );
  }

  if (filters.search) {
    products = products.filter((product) =>
      matchesProductSearch(product, filters.search),
    );
  }

  if (filters.sort === 'price-asc' || filters.sort === 'price-desc') {
    const direction = filters.sort === 'price-asc' ? 1 : -1;
    products.sort((a, b) => {
      const aMin = Math.min(...a.variants.map((v) => v.salePrice));
      const bMin = Math.min(...b.variants.map((v) => v.salePrice));
      return (aMin - bMin) * direction;
    });
  } else if (filters.sort === 'newest') {
    products.sort((a, b) => {
      const aTime = Date.parse(a.createdAt || '') || 0;
      const bTime = Date.parse(b.createdAt || '') || 0;
      return bTime - aTime || b.id - a.id;
    });
  }

  const limit = parsePositiveLimit(filters.limit, null, 100);
  if (limit) {
    products = products.slice(0, limit);
  }

  return products;
}

/**
 * M1. Portada: Obtiene el resumen de las 3 líneas de colección (Femenina, Urbana, Mascotas)
 * junto con los últimos productos (Novedades) desde PostgreSQL (`v_inventory_availability`).
 */
export async function getPublicHomeCatalog(options = {}) {
  const limit = parsePositiveLimit(options.limit, 8, 24);
  const allProducts = await listPublicProducts({ sort: 'newest' });

  const lines = PUBLIC_STORE_LINES.map((line) => {
    const lineProducts = allProducts.filter((product) => product.line === line.id);
    const availableStock = lineProducts.reduce(
      (sum, product) =>
        sum +
        product.variants.reduce(
          (variantSum, variant) => variantSum + (Number(variant.availableStock) || 0),
          0,
        ),
      0,
    );

    return {
      ...line,
      path: `/catalogo/${line.slug}`,
      productCount: lineProducts.length,
      availableStock,
    };
  });

  return {
    lines,
    newArrivals: allProducts.slice(0, limit),
  };
}

/**
 * M8. Búsqueda Global: Devuelve sugerencias rápidas por línea cuando no hay texto
 * y resultados filtrados en tiempo real sobre nombres y categorías cuando se envía `search`.
 */
export async function searchPublicCatalog(options = {}) {
  const rawSearch = String(options.search || '').trim();
  const limit = parsePositiveLimit(options.limit, 10, 50);

  const suggestions = PUBLIC_STORE_LINES.map((line) => ({
    ...line,
    path: `/catalogo/${line.slug}`,
  }));

  if (!rawSearch) {
    return {
      query: '',
      suggestions,
      results: [],
    };
  }

  const results = await listPublicProducts({
    search: rawSearch,
    sort: 'newest',
    limit,
  });

  return {
    query: rawSearch,
    suggestions,
    results,
  };
}

export async function getPublicProductBySlug(slug) {
  const productId = extractProductIdFromSlug(slug);

  if (productId) {
    const { rows } = await pool.query(
      `${BASE_CATALOG_QUERY} AND p.id = $1 ORDER BY v.id ASC`,
      [productId],
    );
    const grouped = groupRowsIntoProducts(rows);
    if (grouped.length > 0) {
      return grouped[0];
    }
  }

  // Búsqueda de respaldo por nombre normalizado si el slug no trae sufijo numérico
  const normalizedTarget = slugifyText(slug);
  const { rows } = await pool.query(`${BASE_CATALOG_QUERY} ORDER BY p.id ASC, v.id ASC`);
  const grouped = groupRowsIntoProducts(rows);
  const found = grouped.find(
    (item) => item.slug === slug || slugifyText(item.name) === normalizedTarget,
  );

  if (!found) {
    throw new HttpError(404, 'Producto no encontrado');
  }

  return found;
}

export async function listPublicCategories() {
  const { rows } = await pool.query(
    `SELECT id, name FROM categories WHERE is_active = true ORDER BY name ASC`,
  );

  return rows.map((row) => ({
    id: Number(row.id),
    name: row.name,
    line: mapCategoryToLine(row.name),
  }));
}
