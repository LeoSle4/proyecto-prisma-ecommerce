# Backend Público — Tienda Prisma E-commerce

API REST en **Node.js + Express + `pg`** que conecta la tienda online pública con la base de datos PostgreSQL 17 del gestor administrativo (`proyecto-prisma`) para mantener inventario y pedidos sincronizados en tiempo real.

## Cómo funciona la sincronización de stock

- El catálogo público (`GET /api/public/catalog/products` y `/products/:slug`) lee la vista `v_inventory_availability` del gestor (`available_stock = current_stock - reservas ACTIVE`).
- Al confirmar una compra (`POST /api/public/orders`), el backend ejecuta una transacción con bloqueo de filas (`FOR UPDATE` sobre `product_variants`), valida disponibilidad real, inserta en `orders` (`channel = 'TIENDA_ONLINE'`), `order_details`, `order_status_history` y crea una reserva `ACTIVE` en `inventory_reservations`.
- De esa forma, el `available_stock` disminuye al instante tanto en el e-commerce como en el POS del gestor administrativo, sin romper el Kardex ni duplicar ventas.

## Endpoints

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Verifica estado del servidor y conexión a PostgreSQL |
| `GET` | `/api/public/catalog/home` | Resumen de las 3 líneas de colección y lista de novedades (`limit`) para la Portada (M1) |
| `GET` | `/api/public/catalog/search` | Sugerencias rápidas por línea (sin texto) y búsqueda interactiva en tiempo real (`search`, `limit`) para Búsqueda Global (M8) |
| `GET` | `/api/public/catalog/products` | Lista productos activos con variantes y `availableStock` (filtros: `line`, `category`, `size`, `search`, `sort`, `limit`) |
| `GET` | `/api/public/catalog/products/:slug` | Obtiene detalle de un producto activo por slug |
| `GET` | `/api/public/catalog/categories` | Lista categorías activas y su línea mapeada |
| `POST` | `/api/public/orders` | Crea pedido web, valida stock y registra reserva activa en `inventory_reservations` |
| `GET` | `/api/public/orders/:code` | Consulta un pedido por su código (`WEB-YYYY-XXXXX`) para seguimiento |

## Ejecución local (sin Docker)

```bash
cd backend
cp .env.example .env
# Configurar DATABASE_URL (Neon Tech del gestor o Postgres local)
npm install
npm run dev
```

## Ejecución con Docker Compose (desde la raíz del repo)

1. Copia `.env.docker.example` a `.env` en la raíz:
   ```bash
   cp .env.docker.example .env
   ```
2. **Con PostgreSQL local (espejo del esquema V1/V2 del gestor + datos demo):**
   ```bash
   docker compose up --build -d
   ```
   - Frontend (Nginx + proxy `/api`): `http://localhost:8080`
   - Backend API: `http://localhost:3000/api/health`
   - PostgreSQL local: `localhost:5432`
3. **Conectado directo a la BD compartida de Neon Tech del gestor:**
   Edita `.env` con `DATABASE_URL=<url-neon-con-pooler>` y `DB_SSL=true`, y levanta solo backend y frontend:
   ```bash
   docker compose up --build -d backend frontend
   ```
