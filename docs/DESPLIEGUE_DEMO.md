# Despliegue de la demo pública

Demo gratuita con la tienda y el ERP sobre una misma base de datos.

| Pieza | Servicio | Configuración |
| :--- | :--- | :--- |
| Base de datos | Neon | proyecto nuevo, separado del equipo |
| Backend del ERP | Render | `render.yaml` del repo `proyecto-prisma` |
| Backend de la tienda | Render | `render.yaml` de este repo |
| Frontend del ERP | Vercel | carpeta `frontend` de `proyecto-prisma` |
| Frontend de la tienda | Vercel | pipeline de GitHub Actions ya existente |

Los cambios de ambos repositorios deben estar subidos a GitHub antes de empezar. El ERP se despliega desde un fork propio; activa los flujos en la pestaña **Actions** del fork. Render publica cada backend solo cuando pasan los checks (`autoDeployTrigger: checksPass`).

## 1. Base de datos en Neon

Crea un proyecto nuevo y copia dos cadenas de conexión: la directa y la que usa *pooler*. No las guardes en el repositorio.

## 2. Backend del ERP

En Render, **New > Blueprint** y elige el repositorio del ERP.

| Variable | Valor |
| :--- | :--- |
| `DB_URL` | `jdbc:postgresql://<host-directo>/<base>?sslmode=require` |
| `DB_USER` | usuario de Neon |
| `DB_PASSWORD` | contraseña de Neon |
| `JWT_SECRET` | lo genera Render |
| `CORS_ALLOWED_ORIGINS` | URL del frontend del ERP, sin barra final. Aún no existe: usa `http://localhost:5173` y cámbiala en el paso 5 |

El primer arranque crea el esquema con Flyway.

### Cambia la contraseña de `admin` en cuanto el servicio responda

El backend ya es público y la contraseña temporal está en el README del ERP. Hazlo ahora, desde la terminal. La contraseña nueva necesita al menos 8 caracteres, una mayúscula, un número y un símbolo.

```bash
ERP=https://<erp>.onrender.com/api

# Devuelve un token
curl -s "$ERP/auth/login" -H 'Content-Type: application/json' \
  -d '{"username":"admin","password":"<temporal>"}'

curl -s "$ERP/auth/change-password" -H 'Content-Type: application/json' \
  -H "Authorization: Bearer <token>" \
  -d '{"currentPassword":"<temporal>","newPassword":"<nueva>"}'
```

Comprueba que el login con la contraseña temporal ya falla. No publiques esa cuenta en el portafolio.

## 3. Datos de demostración

Con el esquema ya creado, en este repositorio define en GitHub (**Settings > Secrets and variables > Actions**):

| Tipo | Nombre | Valor |
| :--- | :--- | :--- |
| Secreto | `NEON_DIRECT_URL` | cadena directa de Neon con `?sslmode=require` |
| Variable | `STORE_URL` | URL pública del frontend de la tienda |

Después ejecuta **Actions > Cargar datos de demostración > Run workflow**. El flujo aparece cuando su archivo está en la rama por defecto (`main`). Con los datos iniciales del ERP quedan 17 productos.

## 4. Backend de la tienda

En Render, **New > Blueprint** y elige este repositorio.

| Variable | Valor |
| :--- | :--- |
| `DATABASE_URL` | cadena de Neon con *pooler* y `?sslmode=require` |
| `CORS_ORIGIN` | URLs del frontend de la tienda (producción y, si la usas, staging), separadas por comas y sin barra final |

Comprueba `https://<servicio>.onrender.com/api/health`: debe responder `"database":"connected"`.

## 5. Frontend del ERP

```bash
cd proyecto-prisma/frontend
vercel link
vercel env add VITE_BASE_PATH production   # /
vercel env add VITE_API_URL production     # https://<erp>.onrender.com/api
vercel --prod
```

Después copia la URL final en `CORS_ALLOWED_ORIGINS` del backend del ERP.

## 6. Frontend de la tienda

En GitHub, **Settings > Secrets and variables > Actions > Variables**, define `VITE_API_URL` como `https://<tienda>.onrender.com` (sin `/api`) y vuelve a ejecutar el despliegue. Define también `VITE_WHATSAPP_NUMBER` si quieres el botón de WhatsApp.

El pipeline solo despliega si la variable `VERCEL_DEPLOY` es `true` y existen los secretos `VERCEL_TOKEN`, `VERCEL_ORG_ID` y `VERCEL_PROJECT_ID`; sin eso puede terminar en verde sin publicar nada. Un push a `develop` publica en staging. Producción sale solo desde `main` y requiere aprobar el entorno.

## 7. Comprobación final

1. Compra un producto en la tienda.
2. Verifica que el pedido aparece en el ERP y que el stock bajó.
3. Avanza el pedido en el ERP y consulta el seguimiento en la tienda.
4. Crea más de 10 pedidos seguidos desde la misma red: el siguiente debe responder 429. Prueba desde otra red que no quede bloqueada. Si ambas comparten el límite, ajusta `TRUST_PROXY`.

La tienda admite hasta 10 unidades por producto y 20 líneas por pedido. El seguimiento admite 30 consultas por minuto desde una misma red (`ORDER_LOOKUP_RATE_LIMIT_MAX`).

## Límites del plan gratuito

- Los servicios de Render se suspenden tras 15 minutos sin tráfico y tardan cerca de un minuto en despertar. Abre ambos antes de mostrar la demo.
- Las 750 horas mensuales de Render se comparten entre todos los servicios de la cuenta.
- Neon ofrece 1 GB de almacenamiento y 100 CU-horas por proyecto.

Fuentes: [Render](https://render.com/docs/free) y [Neon](https://neon.com/faqs/free-plan-limits-and-quotas).
