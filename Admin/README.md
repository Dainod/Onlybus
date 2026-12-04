# OnlyBus Admin

Dashboard web (solo navegador) para administrar OnlyBus. Acceso exclusivo para usuarios con rol `admin`.

## Ejecutar

```bash
cd Admin
npm install
cp .env.example .env.local   # ajusta VITE_API_URL si el backend no está en localhost:3000
npm run dev                  # http://localhost:5173
```

`npm run build` valida tipos y genera `dist/`.

## Primer administrador

El registro público siempre crea Pasajeros (el backend ignora `role_id`). Para crear el primer admin,
registra una cuenta normal y promuévela en la base de datos:

```sql
UPDATE users SET role_id = 1 WHERE email = 'tu-correo@ejemplo.com';
```

A partir de ahí, los demás admins se promueven desde **Usuarios** en el Dashboard.

## Seguridad

- Todas las rutas `/api/admin/*` y las escrituras de `/api/routes`, `/api/stops` y `/api/buses` pasan por
  `checkAdmin` (Backend/src/middlewares/auth.middleware.js), que en cada petición confirma en la BD que el
  usuario existe, está activo y tiene rol admin. Quitar el rol o desactivar la cuenta corta el acceso al instante.
- El token de admin dura 8 h y se guarda en `sessionStorage` (se borra al cerrar el navegador).
- Cualquier 401/403 cierra la sesión en el Dashboard.
- Cada creación, edición o eliminación queda registrada en `admin_audit_logs` (página **Auditoría**).

## Estructura

```
src/
  components/
    auth/      AdminRoute (protege las páginas)
    layout/    Sidebar, Topbar, DashboardLayout
    fleet/     FleetMap, FleetLegend, BusStatusBadge
    ui/        Button, Badge, Card, StatCard, DataTable, Modal, FormField, ...
  pages/       Una página por sección
  services/    Llamadas a la API (axios)
  context/     AuthContext (sesión)
  hooks/       useAsync, useAction
  constants/   Config, roles, navegación
  theme/       applyTheme: expone Mobile/constants/colors.ts y theme.ts como variables CSS
```

Los colores vienen de `Mobile/constants/colors.ts` (alias `@shared`). En los CSS se usan siempre como
`var(--color-*)`, nunca como valores escritos a mano.
