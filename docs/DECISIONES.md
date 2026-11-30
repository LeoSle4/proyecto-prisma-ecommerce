# Decisiones Técnicas — Tienda Prisma E-commerce

Registro consolidado de decisiones de arquitectura, estilos e integración del proyecto. Para la versión publicada en el Wiki de GitHub, ver también `docs/wiki/Decisiones-Tecnicas.md`.

## 1. Contraste de texto en Badges
- **Contexto:** `#059669` (emerald) y `#d97706` (amber) sobre fondo claro tienen contraste menor a 4.5:1 para texto pequeño.
- **Decisión:** Se declararon en `@theme` los tokens `--color-emerald-text: #047857` y `--color-amber-text: #b45309` para el texto de `.badge-emerald` y `.badge-amber`, y tokens `--color-*-border` para evitar hex sueltos fuera de `@theme`.

## 2. Resolución de variantes en `CartContext` (Mock y API real)
- **Contexto:** `CartContext` expone `addItem(variantId, quantity)`, `subtotal` y `totalItems` sin que los componentes importen JSON ni llamen a `fetch` directamente.
- **Decisión:** `catalogService` expone `findVariantInCatalog(variantId)`. En modo mock consulta `mockCatalog.json`; en modo API real (`VITE_USE_MOCK=false`) mantiene una caché en memoria alimentada por `getProducts()` / `getProductBySlug()`, y `CartContext` precarga y reconcilia el carrito al montar. Si `localStorage` está bloqueado, opera en memoria.

## 3. Altura táctil en móvil
- **Contexto:** Área táctil mínima de 44 px (`min-h-11`) en móvil e inputs de 16 px (`text-base`) para evitar zoom automático en iOS.
- **Decisión:** `.btn-md` y `.btn-lg` garantizan `min-h-11` en móvil y `.input-element` aplica `h-12 text-base sm:h-10 sm:text-sm`.

## 4. Backend público propio conectado a la BD compartida del gestor
- **Contexto:** El e-commerce debe reflejar en tiempo real el inventario administrado por el gestor (`proyecto-prisma`, PostgreSQL 17 en Neon Tech) y descontar stock al confirmar una compra web sin depender de modificar el otro repositorio.
- **Decisión:** Se implementó `backend/` en **Node.js + Express + `pg`** conectado directamente a la misma base de datos PostgreSQL del gestor (sin alterar sus migraciones Flyway `V1`/`V2`):
  - **Catálogo público:** lee `products`, `categories`, `product_variants` y la vista `v_inventory_availability` (nunca expone `cost_price` ni `sku`).
  - **Pedidos y descuento de stock:** `POST /api/public/orders` bloquea las variantes con `FOR UPDATE`, valida `available_stock`, inserta en `orders` (`channel = 'TIENDA_ONLINE'`), `order_details`, `order_status_history` y crea una reserva `ACTIVE` en `inventory_reservations`. Así `v_inventory_availability.available_stock` disminuye al instante tanto en el e-commerce como en el POS del gestor, manteniendo intacta la regla del Kardex físico al despachar.
  - **Compatibilidad de campos:** si el cliente no ingresa referencia, el backend guarda `'Sin referencia'` para cumplir `CHECK (btrim(reference) <> '')`. Para `created_by`, se usa `ECOMMERCE_SYSTEM_USER_ID` o automáticamente el usuario `admin` activo del gestor.

## 5. Dockerización y proxy Nginx
- **Contexto:** Facilitar pruebas locales reproducibles del stack completo y despliegue portable.
- **Decisión:** `docker-compose.yml` orquesta `frontend` (Nginx sirviendo `dist/` y haciendo proxy de `/api/*` → `backend:3000`), `backend` (Node 22 Alpine con `HEALTHCHECK`) y `postgres` (PostgreSQL 17 inicializado con `V1` + `V2` del gestor + datos demo en `docker/postgres/init/`). Para conectar a Neon Tech, basta configurar `DATABASE_URL` y `DB_SSL=true` en `.env` y levantar `backend` y `frontend`.
