export class HttpError extends Error {
  constructor(status, message, details = null) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.details = details;
  }
}

export function slugifyText(value = '') {
  return String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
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
export function mapCategoryToLine(categoryName = '') {
  const normalized = slugifyText(categoryName);

  if (
    normalized.includes('mascota') ||
    normalized.includes('perro') ||
    normalized.includes('gato') ||
    normalized.includes('pet') ||
    normalized.includes('paseo') ||
    normalized.includes('descanso')
  ) {
    return 'MASCOTAS';
  }

  if (
    normalized.includes('urbana') ||
    normalized.includes('urbano') ||
    normalized.includes('street') ||
    normalized.includes('polera') ||
    normalized.includes('jogger') ||
    normalized.includes('casaca') ||
    normalized.includes('polo')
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
