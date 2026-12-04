// Prisma serializa los Decimal como string
type Decimal = string;

export type ApiList<T> = { ok: boolean; total: number; data: T[] };
export type ApiPage<T> = ApiList<T> & { page: number; pageSize: number };
export type ApiItem<T> = { ok: boolean; message?: string; data: T };

export type AdminUser = {
  id: number;
  name: string;
  email: string;
  role_id: number;
  created_at?: string | null;
  roles?: { name: string } | null;
};

export type Stats = {
  users: { total: number; active: number; admins: number; newLast24h: number };
  buses: { total: number; active: number; online: number };
  routes: { total: number };
  stops: { total: number };
  gpsDevices: { total: number; active: number };
  tracking: { last24h: number };
  alerts: { active: number };
  favorites: { total: number };
  onlineThresholdMin: number;
};

export type RouteSummary = { id: number; name: string };

export type Bus = {
  id: number;
  plate: string;
  is_active: boolean | null;
  is_online: boolean;
  bus_current_location: {
    latitude: Decimal;
    longitude: Decimal;
    speed: Decimal | null;
    heading: number | null;
    updated_at: string | null;
  } | null;
  gps_devices: { id: number; device_code: string; is_active: boolean | null } | null;
  bus_routes: { id: number; route_id: number; routes: RouteSummary }[];
  _count: { proximity_alerts: number };
};

export type GpsDevice = {
  id: number;
  device_code: string;
  bus_id: number | null;
  is_active: boolean | null;
  created_at: string | null;
  last_seen: string | null;
  buses: { id: number; plate: string } | null;
};

export type Stop = {
  id: number;
  name: string;
  latitude: Decimal;
  longitude: Decimal;
};

export type Route = {
  id: number;
  name: string;
  description: string | null;
  created_at: string | null;
  _count?: { route_stops: number };
};

export type RouteDetail = Route & {
  route_stops: { id: number; stop_id: number; stop_order: number; stops: Stop }[];
};

export type Role = { id: number; name: string };

export type User = {
  id: number;
  name: string;
  email: string;
  role_id: number | null;
  is_active: boolean | null;
  created_at: string | null;
  roles: { name: string } | null;
  _count: { favorites: number; proximity_alerts: number };
};

export type RouteNotification = {
  id: number;
  title: string | null;
  message: string | null;
  route_id: number | null;
  created_at: string | null;
  routes: RouteSummary | null;
};

export type AuditLog = {
  id: number;
  user_id: number | null;
  target_table: string | null;
  record_id: number | null;
  action: 'CREATE' | 'READ' | 'UPDATE' | 'DELETE' | null;
  description: string | null;
  created_at: string | null;
  users: { id: number; name: string; email: string } | null;
};

export type RouteStat = { id: number; name: string; stops: number; favorites: number; buses: number };

export type Analytics = {
  gpsByHour: { hour: string; count: number }[];
  gpsStatus: { transmitting: number; silent: number; unassigned: number; inactive: number };
  users: { admins: number; passengersActive: number; passengersInactive: number };
  audit: { windowDays: number; byAction: Partial<Record<'CREATE' | 'UPDATE' | 'DELETE' | 'READ', number>> };
  routes: { byStops: RouteStat[]; byFavorites: RouteStat[] };
  onlineThresholdMin: number;
};
