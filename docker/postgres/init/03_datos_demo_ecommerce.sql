-- Datos de prueba locales (solo se ejecutan al inicializar el contenedor Postgres de desarrollo).
-- No altera la base de datos de Neon Tech del gestor.

INSERT INTO products (category_id, name, description, image_url, is_active)
SELECT c.id, 'Blusa de satén cuello halter Perla', 'Blusa fluida en satén suave con caída ligera.', NULL, true
FROM categories c WHERE c.name = 'Ropa Juvenil Femenina'
ON CONFLICT DO NOTHING;

INSERT INTO products (category_id, name, description, image_url, is_active)
SELECT c.id, 'Polera oversize negra', 'Polera con capucha en algodón franela pesado de corte oversize.', NULL, true
FROM categories c WHERE c.name = 'Ropa Urbana'
ON CONFLICT DO NOTHING;

INSERT INTO products (category_id, name, description, image_url, is_active)
SELECT c.id, 'Polera polar térmica para mascota Celeste', 'Abrigo polar suave con abertura para correa.', NULL, true
FROM categories c WHERE c.name = 'Ropa de Mascotas'
ON CONFLICT DO NOTHING;

INSERT INTO product_variants (product_id, sku, size_label, color_label, cost_price, sale_price, current_stock, is_active)
SELECT p.id, 'FEM-BLU-S-MAR', 'S', 'Marfil', 35.0000, 69.90, 6, true
FROM products p WHERE p.name = 'Blusa de satén cuello halter Perla'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO product_variants (product_id, sku, size_label, color_label, cost_price, sale_price, current_stock, is_active)
SELECT p.id, 'FEM-BLU-M-MAR', 'M', 'Marfil', 35.0000, 69.90, 2, true
FROM products p WHERE p.name = 'Blusa de satén cuello halter Perla'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO product_variants (product_id, sku, size_label, color_label, cost_price, sale_price, current_stock, is_active)
SELECT p.id, 'URB-POL-M-NEG', 'M', 'Negro', 30.0000, 59.90, 5, true
FROM products p WHERE p.name = 'Polera oversize negra'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO product_variants (product_id, sku, size_label, color_label, cost_price, sale_price, current_stock, is_active)
SELECT p.id, 'URB-POL-L-NEG', 'L', 'Negro', 30.0000, 59.90, 3, true
FROM products p WHERE p.name = 'Polera oversize negra'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO product_variants (product_id, sku, size_label, color_label, cost_price, sale_price, current_stock, is_active)
SELECT p.id, 'MAS-POL-T2-CEL', 'Talla 2', 'Celeste', 14.0000, 29.90, 4, true
FROM products p WHERE p.name = 'Polera polar térmica para mascota Celeste'
ON CONFLICT (sku) DO NOTHING;
