import { apiClient } from '../../../core/api/apiClient';

export async function getProducts(filters = {}, options = {}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== null && value !== '') params.set(key, String(value));
  }
  const query = params.toString();
  const products = await apiClient(`/api/public/catalog/products${query ? `?${query}` : ''}`, options);
  if (!Array.isArray(products) || products.some((p) => !p || !Array.isArray(p.variants))) {
    throw new Error('La respuesta del catálogo no es válida.');
  }
  return products;
}

export function getProductBySlug(slug, options = {}) {
  return apiClient(`/api/public/catalog/products/${encodeURIComponent(slug)}`, options);
}

export function getCategories() {
  return apiClient('/api/public/catalog/categories');
}

// Resolver aislado por respuesta: una búsqueda filtrada nunca invalida el carrito.
export function createVariantResolver(products) {
  const variants = new Map();
  for (const product of products) {
    for (const variant of product.variants) {
      variants.set(Number(variant.id), {
        variantId: Number(variant.id), productId: Number(product.id),
        slug: product.slug, name: product.name, image: product.images?.[0] || '',
        size: variant.size, color: variant.color,
        salePrice: Number(variant.salePrice), availableStock: Number(variant.availableStock),
      });
    }
  }
  return (id) => variants.get(Number(id)) || null;
}

export const catalogService = { getProducts, getProductBySlug, getCategories };
