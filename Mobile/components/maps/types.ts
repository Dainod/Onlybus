// components/maps/types.ts
import { decodePolyline, distanceMeters, type LatLng } from './polyline';

// ---------- Shapes tal como las devuelve el backend real ----------

export interface StopRaw {
  id: number;
  name: string;
  latitude: string;  // Decimal -> string (Prisma sin conversión)
  longitude: string;
}

export interface RouteStopRaw {
  id: number;
  route_id: number;
  stop_id: number;
  stop_order: number;
  stops: StopRaw;
}

// GET /api/routes/:id -> { route: RouteDetailRaw }
export interface RouteDetailRaw {
  id: number;
  name: string;
  description: string | null;
  created_at: string;
  path?: string | null; // recorrido real por las calles (encoded polyline); null = en recta
  route_stops: RouteStopRaw[]; // ya viene ordenado por stop_order (orderBy en el controller)
}

// GET /api/routes -> { routes: RouteListItemRaw[] }
export interface RouteListItemRaw {
  id: number;
  name: string;
  description: string | null;
  created_at: string;
  _count: {
    route_stops: number;
  };
}

export interface BusCurrentLocationRaw {
  bus_id: number;
  latitude: string;
  longitude: string;
  speed: string | null;
  heading: number | null;
  updated_at: string;
}

export interface BusRaw {
  id: number;
  plate: string;
  is_active: boolean;
  bus_current_location: BusCurrentLocationRaw | null;
}

// ---------- Shapes "limpios" que usan tus componentes de mapa ----------

export interface Stop {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
}

export interface Route {
  id: number;
  name: string;
  description: string | null;
  stops: Stop[];
  // Recorrido real por las calles. Si la ruta no lo tiene, se usan las paradas en recta.
  path: LatLng[] | null;
  // Ruta circular: termina donde empezó (la primera parada es origen y destino)
  circular: boolean;
}

export interface RouteSummary {
  id: number;
  name: string;
  description: string | null;
  stopCount: number;
}

export interface BusWithLocation {
  id: number;
  plate: string;
  isActive: boolean;
  latitude: number | null;
  longitude: number | null;
  heading: number | null;
  speed: number | null;
}

// ---------- Mappers: Raw (backend) -> Clean (UI) ----------

export function mapRouteDetail(raw: RouteDetailRaw): Route {
  let path: LatLng[] | null = null;
  try {
    path = raw.path ? decodePolyline(raw.path) : null;
  } catch {
    path = null; // recorrido dañado: se dibuja en recta
  }
  const circular =
    !!path && path.length > 2 && distanceMeters(path[0], path[path.length - 1]) < 150;

  return {
    id: raw.id,
    name: raw.name,
    description: raw.description,
    path,
    circular,
    stops: raw.route_stops
      .slice()
      .sort((a, b) => a.stop_order - b.stop_order)
      .map((rs) => ({
        id: rs.stops.id,
        name: rs.stops.name,
        latitude: parseFloat(rs.stops.latitude),
        longitude: parseFloat(rs.stops.longitude),
      })),
  };
}

export function mapRouteSummary(raw: RouteListItemRaw): RouteSummary {
  return {
    id: raw.id,
    name: raw.name,
    description: raw.description,
    stopCount: raw._count.route_stops,
  };
}

export function mapBus(raw: BusRaw): BusWithLocation {
  const loc = raw.bus_current_location;
  return {
    id: raw.id,
    plate: raw.plate,
    isActive: raw.is_active,
    latitude: loc ? parseFloat(loc.latitude) : null,
    longitude: loc ? parseFloat(loc.longitude) : null,
    heading: loc?.heading ?? null,
    speed: loc?.speed ? parseFloat(loc.speed) : null,
  };
}
