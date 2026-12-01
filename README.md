# Tienda Prisma — E-commerce Público

Tienda online pública de **Tienda Prisma** (Moda Femenina, Moda Urbana y Mascotas), integrada en tiempo real con la base de datos PostgreSQL del gestor administrativo (`proyecto-prisma`) para mantener el inventario y los pedidos sincronizados.

## Arquitectura y estructura del repositorio

```text
proyecto-prisma-ecommerce/
├── frontend/                   # SPA React 19 + Vite + Tailwind CSS v4 (Nginx en Docker)
│   ├── src/
│   │   ├── core/               # apiClient, CartContext, ToastContext, AppRouter (HashRouter)
│   │   ├── feature/            # home, catalog, cart, checkout, tracking, system
│   │   └── shared/             # componentes UI, constantes y utilidades (PEN / es-PE)
│   ├── Dockerfile
│   └── nginx.conf              # Proxy /api/* → backend:3000
├── backend/                    # API REST Node.js + Express + pg (conectada a PostgreSQL 17)
│   ├── src/
│   │   ├── config/             # env.js y pool PostgreSQL (Neon SSL o Postgres local)
│   │   ├── routes/             # /api/public/catalog y /api/public/orders
│   │   ├── services/           # lectura de v_inventory_availability y reservas ACTIVE
│   │   └── utils/              # mappers entre esquema del gestor y contrato e-commerce
│   ├── Dockerfile
│   └── README.md
├── docker/
│   └── postgres/init/          # DDL V1 + semilla V2 del gestor + datos demo locales
├── docs/
│   ├── ESTILO_ECOMMERCE.md     # Guía oficial de diseño, tokens y microcopy
│   ├── DECISIONES.md           # Registro de decisiones técnicas
│   ├── FALTANTES_FRONTEND.md   # Estado de módulos y pendientes reales
│   ├── wiki/                   # Documentación completa (sincronizada al Wiki de GitHub)
│   └── diagramas/              # Fuentes HTML y generador SVG de los diagramas
├── docker-compose.yml          # Orquestación de frontend, backend y Postgres local
└── .env.docker.example         # Plantilla de variables para Docker Compose
```

## Inicio rápido con Docker Compose (recomendado)

1. Copia la plantilla de variables de entorno en la raíz:

```bash
cp .env.docker.example .env
```

2. **Modo local completo** (levanta PostgreSQL 17 espejo del gestor + backend + frontend):

```bash
docker compose up --build -d
```

- Tienda (Frontend): `http://localhost:8080`
- API Healthcheck: `http://localhost:3000/api/health`
- PostgreSQL local: `localhost:5432`

3. **Modo conectado a Neon Tech (misma BD que el gestor administrativo):**
   Edita `.env` con la `DATABASE_URL` de Neon y `DB_SSL=true`, y levanta solo `backend` y `frontend`:

```bash
docker compose up --build -d backend frontend
```

## Desarrollo local sin Docker

### Frontend (`frontend/`)

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

| Script | Descripción |
| :--- | :--- |
| `npm run dev` | Servidor de desarrollo Vite (`http://localhost:5173`) |
| `npm run lint` | Linter con `oxlint` |
| `npm run test:ci` | Pruebas unitarias con Vitest + cobertura |
| `npm run build` | Build de producción en `frontend/dist/` |

Variables en `frontend/.env`:
- `VITE_API_URL=http://localhost:3000`
- `VITE_WHATSAPP_NUMBER`: número real de atención, con código de país y sin `+`.

El catálogo, carrito y pedidos usan exclusivamente la API. `VITE_USE_MOCK` ya no se utiliza.
El carrito empieza vacío y persiste solo IDs y cantidades en `prisma_store_api_cart_v2`;
no se importan carritos demo antiguos. Sin API disponible se muestra un error con reintento
y se bloquea la confirmación, conservando la selección. Con `VITE_API_URL` vacío, Vite
redirige `/api` a `localhost:3000` en desarrollo; Docker utiliza Nginx.

### Backend (`backend/`)

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

| Script | Descripción |
| :--- | :--- |
| `npm run dev` | Servidor Express con recarga automática (`node --watch`) |
| `npm run lint` | Linter con `oxlint` |
| `npm test` | Pruebas unitarias (`node --test`) |

## Sincronización de inventario con el gestor

- **Lectura:** El catálogo público consulta `v_inventory_availability` (`available_stock = current_stock - reservas ACTIVE`).
- **Compra:** `POST /api/public/orders` bloquea las variantes con `FOR UPDATE`, valida stock real y crea `orders` (`channel = 'TIENDA_ONLINE'`), `order_details`, `order_status_history` e `inventory_reservations` (`status = 'ACTIVE'`). El stock disponible baja al instante tanto en el e-commerce como en el POS del gestor.

## Documentación

- **Guía de diseño:** [docs/ESTILO_ECOMMERCE.md](docs/ESTILO_ECOMMERCE.md)
- **Backend y endpoints:** [backend/README.md](backend/README.md)
- **Decisiones técnicas:** [docs/DECISIONES.md](docs/DECISIONES.md)
- **CI/CD y despliegues:** [docs/wiki/CI-CD.md](docs/wiki/CI-CD.md)
- **Wiki completa:** [docs/wiki/Home.md](docs/wiki/Home.md)
