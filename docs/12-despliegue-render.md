# Despliegue en Render

OnlyBus usa **una sola base de datos: Neon**. El archivo `render.yaml` (raíz del repo) define:

| Servicio | Tipo | Qué es |
|---|---|---|
| `onlybus-api` | Web Service (Node) | El backend (`Backend/`): app móvil + panel de administración |
| `onlybus-admin` | Static Site | El panel de administración (`Admin/`), que habla con `onlybus-api` |

El panel **no se conecta directo a la base**: usa la API, y la API usa Neon.

## Antes de empezar

1. El código en GitHub, en la rama que se va a desplegar.
2. La **cadena de conexión de Neon** (`postgresql://...neon.tech/...?sslmode=require`).
3. Para los correos de reportes: cuenta de **Brevo** (https://www.brevo.com)
   - *Senders, Domains & Dedicated IPs → Senders*: agrega y **verifica** el correo remitente.
   - *SMTP & API → API Keys*: crea una **API key**.

## Si `onlybus-api` ya existe en Render

No crees otro: entra al servicio y en **Environment** agrega las variables nuevas del panel (`CORS_ORIGIN`, `BREVO_API_KEY`, `MAIL_FROM_EMAIL`, `MAIL_FROM_NAME`, `WEEKLY_REPORT_RECIPIENTS` y, opcional, `ADMIN_EMAIL`/`ADMIN_PASSWORD`). Al desplegar la rama nueva toma los endpoints del panel. Luego crea solo el sitio estático `onlybus-admin` (paso 4).

## Desde cero (Blueprint)

1. En Render: **New → Blueprint** y elige el repositorio.
2. Completa las variables `sync: false`:

   | Variable | Servicio | Valor |
   |---|---|---|
   | `DATABASE_URL` | onlybus-api | La cadena de conexión de Neon |
   | `ADMIN_EMAIL` / `ADMIN_PASSWORD` | onlybus-api | Primer admin (opcional; solo se crea si no existe) |
   | `BREVO_API_KEY` | onlybus-api | API key de Brevo |
   | `MAIL_FROM_EMAIL` | onlybus-api | Remitente verificado en Brevo |
   | `WEEKLY_REPORT_RECIPIENTS` | onlybus-api | Correos del reporte semanal, separados por coma (puede ir vacío) |
   | `CORS_ORIGIN` | onlybus-api | Vacío por ahora (paso 4) |
   | `VITE_API_URL` | onlybus-admin | Vacío por ahora (paso 4) |

3. **Apply**. `JWT_SECRET` lo genera Render.
4. Con las URLs ya asignadas:
   - **onlybus-admin → Environment**: `VITE_API_URL` = `https://<url-de-la-api>/api` y luego **Manual Deploy** (Vite la necesita al compilar).
   - **onlybus-api → Environment**: `CORS_ORIGIN` = `https://<url-del-panel>` (sin `/` final).
5. Abre la URL del panel e inicia sesión con una cuenta de rol admin.

## La base de datos

- Al arrancar, la API ejecuta `prisma/seed.js`, que **solo crea lo que falte** (roles `admin` = 1 y `user` = 2, y el primer admin si se definió). **No modifica tablas.**
- Para dar rol de admin a una cuenta existente en Neon:
  ```sql
  UPDATE users SET role_id = 1 WHERE email = 'correo@ejemplo.com';
  ```
- Para desarrollar sin tocar los datos reales, usa una **rama de Neon** (Neon → Branches) y pon esa URL en tu `Backend/.env`.

## A tener en cuenta (plan gratis de Render)

- La API **se duerme** tras ~15 min sin tráfico; la primera petición tarda ~1 min. Mientras duerme no corre el reporte semanal.
- Render gratis **bloquea SMTP**; por eso los correos van por la API HTTP de Brevo.
