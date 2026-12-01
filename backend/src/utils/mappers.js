export class HttpError extends Error {
  constructor(status, message, details = null) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.details = details;
  }
}

export const PUBLIC_STORE_LINES = [
  {
    id: 'FEMENINA',
    slug: 'femenina',
    label: 'Femenina',
    fullName: 'Moda Femenina',
    canonicalCategory: 'Ropa Juvenil Femenina',
  },
  {
    id: 'URBANA',
    slug: 'urbana',
    label: 'Urbana',
    fullName: 'Moda Urbana',
    canonicalCategory: 'Ropa Urbana',
  },
  {
    id: 'MASCOTAS',
    slug: 'mascotas',
    label: 'Mascotas',
    fullName: 'Mascotas',
    canonicalCategory: 'Ropa de Mascotas',
  },
];

export function slugifyText(value = '') {
  return String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    // Runs are already collapsed above; a quantifier here would allow polynomial backtracking
    .replace(/^-|-$/g, '');
}

/**
 * Normaliza un texto para búsqueda interactiva (M8):
 * elimina tildes/diacríticos, convierte a minúsculas y colapsa espacios.
 */
export function normalizeSearchText(value = '') {
  return String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function buildProductSlug(id, name) {
  const base = slugifyText(name) || 'producto';
  return `${base}-${id}`;
}

export function extractProductIdFromSlug(slug = '') {
  const match = String(slug).trim().match(/-(\d+)$/);
  if (match) return Number(match[1]);
  if (/^\d+$/.test(String(slug).trim())) return Number(slug);
  return null;
}

/**
 * Mapea el nombre de categoría de la BD del gestor (`categories.name`)
 * hacia las líneas del e-commerce (`FEMENINA`, `URBANA`, `MASCOTAS`).
 */
export function mapCategoryToLine(categoryName = '', productName = '') {
  const normalizedCategory = slugifyText(categoryName);
  const normalizedProduct = slugifyText(productName);
  const combined = `${normalizedCategory} ${normalizedProduct}`;

  if (
    normalizedCategory.includes('mascota') ||
    normalizedCategory.includes('perro') ||
    normalizedCategory.includes('gato') ||
    normalizedCategory.includes('pet') ||
    normalizedCategory.includes('paseo') ||
    normalizedCategory.includes('descanso') ||
    combined.includes('mascota') ||
    combined.includes('arnes')
  ) {
    return 'MASCOTAS';
  }

  if (
    normalizedCategory.includes('urbana') ||
    normalizedCategory.includes('urbano') ||
    normalizedCategory.includes('street') ||
    normalizedCategory.includes('polera') ||
    normalizedCategory.includes('jogger') ||
    normalizedCategory.includes('casaca') ||
    normalizedCategory.includes('polo') ||
    normalizedCategory.includes('gorra') ||
    (normalizedCategory.includes('accesorio') &&
      (normalizedProduct.includes('urbana') || normalizedProduct.includes('gorra')))
  ) {
    return 'URBANA';
  }

  return 'FEMENINA';
}

export function normalizeLineFilter(line) {
  if (!line) return null;
  const upper = String(line).trim().toUpperCase();
  if (['FEMENINA', 'URBANA', 'MASCOTAS'].includes(upper)) {
    return upper;
  }
  return null;
}

/**
 * Evalúa si un producto coincide con el término de búsqueda global (M8)
 * sobre nombres, categorías y líneas de producto (insensible a tildes y multi-palabra).
 */
export function matchesProductSearch(product, rawSearch = '') {
  const normalizedQuery = normalizeSearchText(rawSearch);
  if (!normalizedQuery) return true;

  const tokens = normalizedQuery.split(' ').filter(Boolean);
  if (tokens.length === 0) return true;

  const lineInfo = PUBLIC_STORE_LINES.find((item) => item.id === product?.line);
  const searchableText = normalizeSearchText(
    [
      product?.name,
      product?.category,
      product?.line,
      lineInfo?.fullName,
      product?.description,
    ]
      .filter(Boolean)
      .join(' '),
  );

  return tokens.every((token) => searchableText.includes(token));
}

export function parsePositiveLimit(rawLimit, fallback = null, maxLimit = 50) {
  if (rawLimit === undefined || rawLimit === null || rawLimit === '') {
    return fallback;
  }
  const parsed = Number.parseInt(String(rawLimit), 10);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return fallback;
  }
  return Math.min(parsed, maxLimit);
}
