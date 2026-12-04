import prisma from '../../db/prisma.js';
import { ROLES } from '../../constants/roles.js';
import { BUS_ONLINE_THRESHOLD_MIN } from '../../constants/tracking.js';

const MAX_AUDIT_ROWS = 300;

const busStatus = (bus, onlineSince) => {
  if (!bus.is_active) return 'inactive';
  if (!bus.gps_devices) return 'noGps';
  return bus.bus_current_location?.updated_at >= onlineSince ? 'online' : 'offline';
};

/** Reúne los datos del reporte: foto actual del sistema + auditoría del rango [from, to]. */
export const getReportData = async ({ from, to }) => {
  const onlineSince = new Date(Date.now() - BUS_ONLINE_THRESHOLD_MIN * 60 * 1000);
  const range = { gte: from, lte: to };

  const [
    buses,
    routes,
    stops,
    usersTotal,
    usersActive,
    admins,
    newUsers,
    gpsTotal,
    gpsActive,
    gpsPoints,
    alertsActive,
    favorites,
    auditByAction,
    auditTotal,
    auditRows
  ] = await Promise.all([
    prisma.buses.findMany({
      include: {
        bus_current_location: { select: { updated_at: true } },
        gps_devices: { select: { device_code: true } },
        bus_routes: { include: { routes: { select: { name: true } } } }
      },
      orderBy: { plate: 'asc' }
    }),
    prisma.routes.count(),
    prisma.stops.count(),
    prisma.users.count(),
    prisma.users.count({ where: { is_active: true } }),
    prisma.users.count({ where: { role_id: ROLES.ADMIN } }),
    prisma.users.count({ where: { created_at: range } }),
    prisma.gps_devices.count(),
    prisma.gps_devices.count({ where: { is_active: true } }),
    prisma.gps_tracking.count({ where: { recorded_at: range } }),
    prisma.proximity_alerts.count({ where: { is_active: true } }),
    prisma.favorites.count(),
    prisma.admin_audit_logs.groupBy({ by: ['action'], where: { created_at: range }, _count: { _all: true } }),
    prisma.admin_audit_logs.count({ where: { created_at: range } }),
    prisma.admin_audit_logs.findMany({
      where: { created_at: range },
      include: { users: { select: { name: true, email: true } } },
      orderBy: { created_at: 'desc' },
      take: MAX_AUDIT_ROWS
    })
  ]);

  const fleet = buses.map((b) => ({
    plate: b.plate,
    status: busStatus(b, onlineSince),
    gps: b.gps_devices?.device_code ?? null,
    routes: b.bus_routes.map((r) => r.routes.name),
    lastReport: b.bus_current_location?.updated_at ?? null
  }));

  const fleetCounts = { online: 0, noGps: 0, offline: 0, inactive: 0 };
  fleet.forEach((b) => fleetCounts[b.status]++);

  return {
    from,
    to,
    generatedAt: new Date(),
    onlineThresholdMin: BUS_ONLINE_THRESHOLD_MIN,
    kpis: {
      busesTotal: buses.length,
      busesActive: buses.filter((b) => b.is_active).length,
      busesOnline: fleetCounts.online,
      routes,
      stops,
      usersTotal,
      usersActive,
      admins,
      newUsers,
      gpsTotal,
      gpsActive,
      gpsPoints,
      alertsActive,
      favorites
    },
    fleet,
    fleetCounts,
    audit: {
      total: auditTotal,
      byAction: Object.fromEntries(auditByAction.map((a) => [a.action, a._count._all])),
      rows: auditRows,
      truncated: auditTotal > MAX_AUDIT_ROWS
    }
  };
};
