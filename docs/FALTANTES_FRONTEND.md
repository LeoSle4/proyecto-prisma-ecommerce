# Estado de Módulos y Pendientes — Tienda Prisma

Estado actualizado del proyecto tras completar los 4 frentes del frontend (M1–M4) e incorporar el backend conectado a la BD del gestor y Docker.

---

## 1. Módulos completados en `develop` / `main`

| Frente | Responsable | Módulos / Entregables | Estado |
| :--- | :--- | :--- | :--- |
| **M1** | Melissa-stars | Portada (`HomePage`) + Búsqueda global `cmdk` (`SearchPalette`) | ✅ Completado |
| **M2** | O3rosamateo | `ProductCard`, Catálogo (`CatalogPage`) con filtros/orden + Galería 3:4 | ✅ Completado |
| **M3** | Luis-Mauricio765 | `SizeSelector`, `QuantitySelector`, lógica de detalle + `CartDrawer` | ✅ Completado |
| **M4** | LeoSle4 | Checkout (`react-hook-form` + Zod), Confirmación, Seguimiento (`OrderTimeline`), CI/CD y Wiki | ✅ Completado |
| **Backend + Docker** | Tatiana (`feat/backend-docker-conexion`) | API Node/Express + `pg` sobre BD del gestor (`v_inventory_availability`, `inventory_reservations`) + `docker-compose.yml` | 🚧 En rama actual |

---

## 2. Pendientes reales para cierre / producción

### Integración y despliegue
- [ ] Probar `docker compose up --build -d` con Docker Desktop iniciado y validar flujo completo de compra (baja de `available_stock` visible en catálogo y en el gestor).
- [ ] Conectar `backend` a la base de datos compartida en **Neon Tech** (`DATABASE_URL` + `DB_SSL=true`) y desplegar el backend en un servicio compatible (Render, Railway, Fly.io o VPS con Docker).
- [ ] Configurar `VITE_API_URL` y `VITE_USE_MOCK=false` en los entornos de Vercel (`staging` y `production`).
- [ ] Agregar job de lint y tests del `backend/` al pipeline `.github/workflows/ci.yml`.

### Limpieza técnica y calidad
- [ ] Unificar los datos de contacto de WhatsApp hoy divididos entre `frontend/src/shared/constants/store.js` y `frontend/src/shared/constants/storeLines.js` en una sola fuente.
- [ ] Cargar fotografías reales de productos en relación 3:4 (CDN o bucket) en la tabla `products.image_url` del gestor.
- [ ] Code-splitting por ruta (`React.lazy`) para reducir el bundle inicial de `frontend` (< 500 kB).
- [ ] Pruebas de integración backend contra PostgreSQL (verificando concurrencia de reservas `FOR UPDATE` y rechazo 409 por stock insuficiente).
