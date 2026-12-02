-- =====================================================================
-- Datos de prueba locales para el E-commerce Público (Portada y Búsqueda)
-- Solo se ejecutan al inicializar el contenedor Postgres de desarrollo.
-- Respeta estrictamente el esquema V1 (01_esquema_inicial.sql) y las
-- 3 categorías canónicas V2 (02_datos_iniciales.sql) sin alterar Neon Tech.
-- =====================================================================

-- Image base URL. Pass -v store_url=https://your-store.example when running with psql;
-- without it the images are served as relative paths from the storefront (/products/<file>).
\if :{?store_url}
\else
  \set store_url ''
\endif

-- 1. Productos de Moda Femenina ('Ropa Juvenil Femenina')
INSERT INTO products (category_id, name, description, image_url, is_active)
SELECT c.id, 'Blusa de satén cuello halter Perla', 'Blusa fluida en satén suave con caída ligera y acabado perlado, ideal para salidas de noche o looks semiformales.', NULL, true
FROM categories c WHERE c.name = 'Ropa Juvenil Femenina'
  AND NOT EXISTS (SELECT 1 FROM products p WHERE p.name = 'Blusa de satén cuello halter Perla');

INSERT INTO products (category_id, name, description, image_url, is_active)
SELECT c.id, 'Vestido midi tejido rib Negro', 'Vestido midi en tejido rib elástico que se adapta a la silueta con abertura lateral discreta.', NULL, true
FROM categories c WHERE c.name = 'Ropa Juvenil Femenina'
  AND NOT EXISTS (SELECT 1 FROM products p WHERE p.name = 'Vestido midi tejido rib Negro');

INSERT INTO products (category_id, name, description, image_url, is_active)
SELECT c.id, 'Pantalón palazzo de lino Arena', 'Pantalón de tiro alto y pierna ancha confeccionado en mezcla fresca de lino para máxima comodidad.', NULL, true
FROM categories c WHERE c.name = 'Ropa Juvenil Femenina'
  AND NOT EXISTS (SELECT 1 FROM products p WHERE p.name = 'Pantalón palazzo de lino Arena');

INSERT INTO products (category_id, name, description, image_url, is_active)
SELECT c.id, 'Conjunto sastre chaleco y pantalón Hielo', 'Set de dos piezas con chaleco entallado de botones y pantalón recto en tono azul hielo.', NULL, true
FROM categories c WHERE c.name = 'Ropa Juvenil Femenina'
  AND NOT EXISTS (SELECT 1 FROM products p WHERE p.name = 'Conjunto sastre chaleco y pantalón Hielo');

INSERT INTO products (category_id, name, description, image_url, is_active)
SELECT c.id, 'Cárdigan corto tejido punto Lavanda', 'Chompa abierta tipo cárdigan en punto suave con botones nacarados.', NULL, true
FROM categories c WHERE c.name = 'Ropa Juvenil Femenina'
  AND NOT EXISTS (SELECT 1 FROM products p WHERE p.name = 'Cárdigan corto tejido punto Lavanda');

-- 2. Productos de Moda Urbana ('Ropa Urbana')
INSERT INTO products (category_id, name, description, image_url, is_active)
SELECT c.id, 'Polera oversize negra', 'Polera con capucha en algodón franela pesado de corte oversize y bolsillo canguro.', NULL, true
FROM categories c WHERE c.name = 'Ropa Urbana'
  AND NOT EXISTS (SELECT 1 FROM products p WHERE p.name = 'Polera oversize negra');

INSERT INTO products (category_id, name, description, image_url, is_active)
SELECT c.id, 'Polo boxy fit algodón pesado Blanco', 'Polo urbano de corte cuadrado en jersey 20/1 peinado con cuello rib reforzado.', NULL, true
FROM categories c WHERE c.name = 'Ropa Urbana'
  AND NOT EXISTS (SELECT 1 FROM products p WHERE p.name = 'Polo boxy fit algodón pesado Blanco');

INSERT INTO products (category_id, name, description, image_url, is_active)
SELECT c.id, 'Jogger cargo ripstop Grafito', 'Pantalón jogger con múltiples bolsillos laterales con tapeta y ajuste elástico en tobillos.', NULL, true
FROM categories c WHERE c.name = 'Ropa Urbana'
  AND NOT EXISTS (SELECT 1 FROM products p WHERE p.name = 'Jogger cargo ripstop Grafito');

INSERT INTO products (category_id, name, description, image_url, is_active)
SELECT c.id, 'Casaca cortaviento reflectiva Hielo', 'Cortaviento ligero impermeable con detalles reflectivos y forro de malla transpirable.', NULL, true
FROM categories c WHERE c.name = 'Ropa Urbana'
  AND NOT EXISTS (SELECT 1 FROM products p WHERE p.name = 'Casaca cortaviento reflectiva Hielo');

INSERT INTO products (category_id, name, description, image_url, is_active)
SELECT c.id, 'Gorra urbana bordada Prisma Negra', 'Gorra de seis paneles en gabardina de algodón con visera curva y regulador metálico.', NULL, true
FROM categories c WHERE c.name = 'Ropa Urbana'
  AND NOT EXISTS (SELECT 1 FROM products p WHERE p.name = 'Gorra urbana bordada Prisma Negra');

-- 3. Productos de Mascotas ('Ropa de Mascotas')
INSERT INTO products (category_id, name, description, image_url, is_active)
SELECT c.id, 'Polera polar térmica para mascota Celeste', 'Abrigo polar suave con abertura para correa y ajuste cómodo en el pecho para días fríos.', NULL, true
FROM categories c WHERE c.name = 'Ropa de Mascotas'
  AND NOT EXISTS (SELECT 1 FROM products p WHERE p.name = 'Polera polar térmica para mascota Celeste');

INSERT INTO products (category_id, name, description, image_url, is_active)
SELECT c.id, 'Arnés acolchado antitirones Menta', 'Arnés ergonómico de malla respirable con doble anillo de seguridad y bandas reflectivas.', NULL, true
FROM categories c WHERE c.name = 'Ropa de Mascotas'
  AND NOT EXISTS (SELECT 1 FROM products p WHERE p.name = 'Arnés acolchado antitirones Menta');

INSERT INTO products (category_id, name, description, image_url, is_active)
SELECT c.id, 'Cama relajante tipo dona Gris Perla', 'Cama circular de felpa larga ultra suave con base antideslizante y relleno hipoalergénico.', NULL, true
FROM categories c WHERE c.name = 'Ropa de Mascotas'
  AND NOT EXISTS (SELECT 1 FROM products p WHERE p.name = 'Cama relajante tipo dona Gris Perla');

INSERT INTO products (category_id, name, description, image_url, is_active)
SELECT c.id, 'Casaca impermeable con capucha Amarillo', 'Poncho ligero resistente al agua con broches fáciles en el pecho y tiras reflectivas.', NULL, true
FROM categories c WHERE c.name = 'Ropa de Mascotas'
  AND NOT EXISTS (SELECT 1 FROM products p WHERE p.name = 'Casaca impermeable con capucha Amarillo');

-- 4. Variantes de productos (respetando uq_variants_sku y uq_variants_product_size_color)
INSERT INTO product_variants (product_id, sku, size_label, color_label, cost_price, sale_price, current_stock, is_active)
SELECT p.id, 'FEM-BLU-S-MAR', 'S', 'Marfil', 35.0000, 69.90, 6, true
FROM products p WHERE p.name = 'Blusa de satén cuello halter Perla'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO product_variants (product_id, sku, size_label, color_label, cost_price, sale_price, current_stock, is_active)
SELECT p.id, 'FEM-BLU-M-MAR', 'M', 'Marfil', 35.0000, 69.90, 2, true
FROM products p WHERE p.name = 'Blusa de satén cuello halter Perla'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO product_variants (product_id, sku, size_label, color_label, cost_price, sale_price, current_stock, is_active)
SELECT p.id, 'FEM-BLU-L-MAR', 'L', 'Marfil', 35.0000, 69.90, 0, true
FROM products p WHERE p.name = 'Blusa de satén cuello halter Perla'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO product_variants (product_id, sku, size_label, color_label, cost_price, sale_price, current_stock, is_active)
SELECT p.id, 'FEM-VES-S-NEG', 'S', 'Negro', 45.0000, 89.90, 5, true
FROM products p WHERE p.name = 'Vestido midi tejido rib Negro'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO product_variants (product_id, sku, size_label, color_label, cost_price, sale_price, current_stock, is_active)
SELECT p.id, 'FEM-VES-M-NEG', 'M', 'Negro', 45.0000, 89.90, 4, true
FROM products p WHERE p.name = 'Vestido midi tejido rib Negro'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO product_variants (product_id, sku, size_label, color_label, cost_price, sale_price, current_stock, is_active)
SELECT p.id, 'FEM-PAL-S-ARE', 'S', 'Arena', 48.0000, 95.00, 1, true
FROM products p WHERE p.name = 'Pantalón palazzo de lino Arena'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO product_variants (product_id, sku, size_label, color_label, cost_price, sale_price, current_stock, is_active)
SELECT p.id, 'FEM-PAL-M-ARE', 'M', 'Arena', 48.0000, 95.00, 3, true
FROM products p WHERE p.name = 'Pantalón palazzo de lino Arena'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO product_variants (product_id, sku, size_label, color_label, cost_price, sale_price, current_stock, is_active)
SELECT p.id, 'FEM-PAL-L-ARE', 'L', 'Arena', 48.0000, 95.00, 5, true
FROM products p WHERE p.name = 'Pantalón palazzo de lino Arena'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO product_variants (product_id, sku, size_label, color_label, cost_price, sale_price, current_stock, is_active)
SELECT p.id, 'FEM-CON-S-HIE', 'S', 'Azul Hielo', 70.0000, 139.90, 0, true
FROM products p WHERE p.name = 'Conjunto sastre chaleco y pantalón Hielo'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO product_variants (product_id, sku, size_label, color_label, cost_price, sale_price, current_stock, is_active)
SELECT p.id, 'FEM-CON-M-HIE', 'M', 'Azul Hielo', 70.0000, 139.90, 0, true
FROM products p WHERE p.name = 'Conjunto sastre chaleco y pantalón Hielo'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO product_variants (product_id, sku, size_label, color_label, cost_price, sale_price, current_stock, is_active)
SELECT p.id, 'FEM-CAR-U-LAV', 'UNICA', 'Lavanda', 38.0000, 74.90, 7, true
FROM products p WHERE p.name = 'Cárdigan corto tejido punto Lavanda'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO product_variants (product_id, sku, size_label, color_label, cost_price, sale_price, current_stock, is_active)
SELECT p.id, 'URB-POL-M-NEG', 'M', 'Negro', 30.0000, 59.90, 4, true
FROM products p WHERE p.name = 'Polera oversize negra'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO product_variants (product_id, sku, size_label, color_label, cost_price, sale_price, current_stock, is_active)
SELECT p.id, 'URB-POL-L-NEG', 'L', 'Negro', 30.0000, 59.90, 2, true
FROM products p WHERE p.name = 'Polera oversize negra'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO product_variants (product_id, sku, size_label, color_label, cost_price, sale_price, current_stock, is_active)
SELECT p.id, 'URB-POL-XL-NEG', 'XL', 'Negro', 30.0000, 59.90, 0, true
FROM products p WHERE p.name = 'Polera oversize negra'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO product_variants (product_id, sku, size_label, color_label, cost_price, sale_price, current_stock, is_active)
SELECT p.id, 'URB-BOX-S-BLA', 'S', 'Blanco', 22.0000, 45.00, 8, true
FROM products p WHERE p.name = 'Polo boxy fit algodón pesado Blanco'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO product_variants (product_id, sku, size_label, color_label, cost_price, sale_price, current_stock, is_active)
SELECT p.id, 'URB-BOX-M-BLA', 'M', 'Blanco', 22.0000, 45.00, 5, true
FROM products p WHERE p.name = 'Polo boxy fit algodón pesado Blanco'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO product_variants (product_id, sku, size_label, color_label, cost_price, sale_price, current_stock, is_active)
SELECT p.id, 'URB-BOX-L-BLA', 'L', 'Blanco', 22.0000, 45.00, 3, true
FROM products p WHERE p.name = 'Polo boxy fit algodón pesado Blanco'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO product_variants (product_id, sku, size_label, color_label, cost_price, sale_price, current_stock, is_active)
SELECT p.id, 'URB-JOG-30-GRA', '30', 'Grafito', 44.0000, 89.00, 2, true
FROM products p WHERE p.name = 'Jogger cargo ripstop Grafito'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO product_variants (product_id, sku, size_label, color_label, cost_price, sale_price, current_stock, is_active)
SELECT p.id, 'URB-JOG-32-GRA', '32', 'Grafito', 44.0000, 89.00, 6, true
FROM products p WHERE p.name = 'Jogger cargo ripstop Grafito'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO product_variants (product_id, sku, size_label, color_label, cost_price, sale_price, current_stock, is_active)
SELECT p.id, 'URB-JOG-34-GRA', '34', 'Grafito', 44.0000, 89.00, 0, true
FROM products p WHERE p.name = 'Jogger cargo ripstop Grafito'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO product_variants (product_id, sku, size_label, color_label, cost_price, sale_price, current_stock, is_active)
SELECT p.id, 'URB-CAS-M-HIE', 'M', 'Hielo / Negro', 60.0000, 119.90, 0, true
FROM products p WHERE p.name = 'Casaca cortaviento reflectiva Hielo'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO product_variants (product_id, sku, size_label, color_label, cost_price, sale_price, current_stock, is_active)
SELECT p.id, 'URB-CAS-L-HIE', 'L', 'Hielo / Negro', 60.0000, 119.90, 0, true
FROM products p WHERE p.name = 'Casaca cortaviento reflectiva Hielo'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO product_variants (product_id, sku, size_label, color_label, cost_price, sale_price, current_stock, is_active)
SELECT p.id, 'URB-GOR-U-NEG', 'UNICA', 'Negro', 18.0000, 39.90, 9, true
FROM products p WHERE p.name = 'Gorra urbana bordada Prisma Negra'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO product_variants (product_id, sku, size_label, color_label, cost_price, sale_price, current_stock, is_active)
SELECT p.id, 'MAS-POL-T2-CEL', 'Talla 2', 'Celeste', 14.0000, 29.90, 5, true
FROM products p WHERE p.name = 'Polera polar térmica para mascota Celeste'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO product_variants (product_id, sku, size_label, color_label, cost_price, sale_price, current_stock, is_active)
SELECT p.id, 'MAS-POL-T4-CEL', 'Talla 4', 'Celeste', 16.0000, 34.90, 2, true
FROM products p WHERE p.name = 'Polera polar térmica para mascota Celeste'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO product_variants (product_id, sku, size_label, color_label, cost_price, sale_price, current_stock, is_active)
SELECT p.id, 'MAS-POL-T6-CEL', 'Talla 6', 'Celeste', 18.0000, 39.90, 0, true
FROM products p WHERE p.name = 'Polera polar térmica para mascota Celeste'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO product_variants (product_id, sku, size_label, color_label, cost_price, sale_price, current_stock, is_active)
SELECT p.id, 'MAS-ARN-S-MEN', 'S', 'Menta', 20.0000, 42.00, 6, true
FROM products p WHERE p.name = 'Arnés acolchado antitirones Menta'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO product_variants (product_id, sku, size_label, color_label, cost_price, sale_price, current_stock, is_active)
SELECT p.id, 'MAS-ARN-M-MEN', 'M', 'Menta', 20.0000, 42.00, 1, true
FROM products p WHERE p.name = 'Arnés acolchado antitirones Menta'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO product_variants (product_id, sku, size_label, color_label, cost_price, sale_price, current_stock, is_active)
SELECT p.id, 'MAS-ARN-L-MEN', 'L', 'Menta', 22.0000, 45.00, 4, true
FROM products p WHERE p.name = 'Arnés acolchado antitirones Menta'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO product_variants (product_id, sku, size_label, color_label, cost_price, sale_price, current_stock, is_active)
SELECT p.id, 'MAS-CAM-60-GRI', '60 cm', 'Gris Perla', 38.0000, 79.90, 3, true
FROM products p WHERE p.name = 'Cama relajante tipo dona Gris Perla'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO product_variants (product_id, sku, size_label, color_label, cost_price, sale_price, current_stock, is_active)
SELECT p.id, 'MAS-CAM-80-GRI', '80 cm', 'Gris Perla', 48.0000, 99.90, 5, true
FROM products p WHERE p.name = 'Cama relajante tipo dona Gris Perla'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO product_variants (product_id, sku, size_label, color_label, cost_price, sale_price, current_stock, is_active)
SELECT p.id, 'MAS-IMP-T3-AMA', 'Talla 3', 'Amarillo', 18.0000, 38.00, 4, true
FROM products p WHERE p.name = 'Casaca impermeable con capucha Amarillo'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO product_variants (product_id, sku, size_label, color_label, cost_price, sale_price, current_stock, is_active)
SELECT p.id, 'MAS-IMP-T5-AMA', 'Talla 5', 'Amarillo', 20.0000, 42.00, 0, true
FROM products p WHERE p.name = 'Casaca impermeable con capucha Amarillo'
ON CONFLICT (sku) DO NOTHING;

-- Product images: the INSERTs above leave image_url empty, so this also fixes rows that already exist.
-- The last three products come from the ERP test-data migration (V3) and are skipped if absent.
UPDATE products SET image_url = :'store_url' || '/products/blusa-de-saten-cuello-halter-perla.jpg' WHERE name = 'Blusa de satén cuello halter Perla';
UPDATE products SET image_url = :'store_url' || '/products/vestido-midi-tejido-rib-negro.jpg' WHERE name = 'Vestido midi tejido rib Negro';
UPDATE products SET image_url = :'store_url' || '/products/pantalon-palazzo-de-lino-arena.jpg' WHERE name = 'Pantalón palazzo de lino Arena';
UPDATE products SET image_url = :'store_url' || '/products/conjunto-sastre-chaleco-y-pantalon-hielo.jpg' WHERE name = 'Conjunto sastre chaleco y pantalón Hielo';
UPDATE products SET image_url = :'store_url' || '/products/cardigan-corto-tejido-punto-lavanda.jpg' WHERE name = 'Cárdigan corto tejido punto Lavanda';
UPDATE products SET image_url = :'store_url' || '/products/polera-oversize-negra.jpg' WHERE name = 'Polera oversize negra';
UPDATE products SET image_url = :'store_url' || '/products/polo-boxy-fit-algodon-pesado-blanco.jpg' WHERE name = 'Polo boxy fit algodón pesado Blanco';
UPDATE products SET image_url = :'store_url' || '/products/jogger-cargo-ripstop-grafito.jpg' WHERE name = 'Jogger cargo ripstop Grafito';
UPDATE products SET image_url = :'store_url' || '/products/casaca-cortaviento-reflectiva-hielo.jpg' WHERE name = 'Casaca cortaviento reflectiva Hielo';
UPDATE products SET image_url = :'store_url' || '/products/gorra-urbana-bordada-prisma-negra.jpg' WHERE name = 'Gorra urbana bordada Prisma Negra';
UPDATE products SET image_url = :'store_url' || '/products/polera-polar-termica-para-mascota-celeste.jpg' WHERE name = 'Polera polar térmica para mascota Celeste';
UPDATE products SET image_url = :'store_url' || '/products/arnes-acolchado-antitirones-menta.jpg' WHERE name = 'Arnés acolchado antitirones Menta';
UPDATE products SET image_url = :'store_url' || '/products/cama-relajante-tipo-dona-gris-perla.jpg' WHERE name = 'Cama relajante tipo dona Gris Perla';
UPDATE products SET image_url = :'store_url' || '/products/casaca-impermeable-con-capucha-amarillo.jpg' WHERE name = 'Casaca impermeable con capucha Amarillo';
UPDATE products SET image_url = :'store_url' || '/products/polera-oversize-streetwear.jpg' WHERE name = 'Polera Oversize Streetwear';
UPDATE products SET image_url = :'store_url' || '/products/vestido-casual-floral-primavera.jpg' WHERE name = 'Vestido Casual Floral Primavera';
UPDATE products SET image_url = :'store_url' || '/products/capa-abrigadora-mascotas-polar.jpg' WHERE name = 'Capa Abrigadora Mascotas Polar';
