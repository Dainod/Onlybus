import prisma from '../db/prisma.js';
import { ROLES } from '../constants/roles.js';
import { BUS_ONLINE_THRESHOLD_MIN } from '../constants/tracking.js';

const HOUR_MS = 60 * 60 * 1000;
const AUDIT_WINDOW_DAYS = 30;
const TOP_ROUTES = 8;

// Puntos GPS recibidos por hora en las últimas 24 h (24 cubetas, las vacías en 0)
const getGpsByHour = async () => {
  const end = new Date(Math.floor(Date.now() / HOUR_MS) * HOUR_MS + HOUR_MS);
  const start = new Date(end.getTime() - 24 * HOUR_MS);

  // recorded_at es "timestamp" sin zona y Prisma lo guarda en UTC: los límites se pasan
  // también como UTC sin zona, si no Postgres los convierte con la zona de la sesión (UTC-5)
  const toUtcTimestamp = (date) => date.toISOString().replace('Z', '');
  const rows = await prisma.$queryRaw`
    SELECT date_trunc('hour', recorded_at) AS hour, COUNT(*)::int AS count
    FROM gps_tracking
    WHERE recorded_at >= ${toUtcTimestamp(start)}::timestamp AND recorded_at < ${toUtcTimestamp(end)}::timestamp
    GROUP BY 1
  `;

  const byHour = new Map(rows.map((r) => [new Date(r.hour).getTime(), r.count]));
  return Array.from({ length: 24 }, (_, i) => {
    const hour = new Date(start.getTime() + i * HOUR_MS);
    return { hour: hour.toISOString(), count: byHour.get(hour.getTime()) ?? 0 };
  });
};

// Dispositivos GPS según si están transmitiendo, callados, sin bus o apagados
const getGpsStatus = async () => {
  const onlineSince = new Date(Date.now() - BUS_ONLINE_THRESHOLD_MIN * 60 * 1000);
  const devices = await prisma.gps_devices.findMany({
    select: { is_active: true, bus_id: true, buses: { select: { bus_current_location: { select: { updated_at: true } } } } }
  });

  const counts = { transmitting: 0, silent: 0, unassigned: 0, inactive: 0 };
  devices.forEach((d) => {
    if (!d.is_active) counts.inactive++;
    else if (!d.bus_id) counts.unassigned++;
    else if (d.buses?.bus_current_location?.updated_at >= onlineSince) counts.transmitting++;
    else counts.silent++;
  });
  return counts;
};

// ==========================================
// DATOS PARA LOS GRÁFICOS DEL RESUMEN
// ==========================================
// GET /api/admin/analytics
export const getAnalytics = async (req, res) => {
  const auditSince = new Date(Date.now() - AUDIT_WINDOW_DAYS * 24 * HOUR_MS);

  try {
    const [gpsByHour, gpsStatus, admins, passengersActive, passengersInactive, auditByAction, routes] = await Promise.all([
      getGpsByHour(),
      getGpsStatus(),
      prisma.users.count({ where: { role_id: ROLES.ADMIN } }),
      prisma.users.count({ where: { role_id: { not: ROLES.ADMIN }, is_active: true } }),
      prisma.users.count({ where: { role_id: { not: ROLES.ADMIN }, is_active: { not: true } } }),
      prisma.admin_audit_logs.groupBy({
        by: ['action'],
        where: { created_at: { gte: auditSince } },
        _count: { _all: true }
      }),
      prisma.routes.findMany({
        select: {
          id: true,
          name: true,
          _count: { select: { route_stops: true, favorites: true, bus_routes: true } }
        }
      })
    ]);

    const routeStats = routes.map((r) => ({
      id: r.id,
      name: r.name,
      stops: r._count.route_stops,
      favorites: r._count.favorites,
      buses: r._count.bus_routes
    }));
    const topBy = (key) => [...routeStats].sort((a, b) => b[key] - a[key]).slice(0, TOP_ROUTES);

    return res.status(200).json({
      ok: true,
      data: {
        gpsByHour,
        gpsStatus,
        users: { admins, passengersActive, passengersInactive },
        audit: {
          windowDays: AUDIT_WINDOW_DAYS,
          byAction: Object.fromEntries(auditByAction.map((a) => [a.action, a._count._all]))
        },
        routes: {
          byStops: topBy('stops'),
          byFavorites: topBy('favorites')
        },
        onlineThresholdMin: BUS_ONLINE_THRESHOLD_MIN
      }
    });
  } catch (error) {
    console.error('[getAnalytics]', error);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  }
};
