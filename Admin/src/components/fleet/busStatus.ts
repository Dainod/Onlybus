import { CircleCheck, CirclePause, SatelliteDish, WifiOff, type LucideIcon } from 'lucide-react';
import type { BadgeTone } from '@/components/ui/Badge';
import type { Bus } from '@/types';

export type BusStatus = 'online' | 'offline' | 'noGps' | 'inactive';

type StatusMeta = { label: string; tone: BadgeTone; icon: LucideIcon; cssVar: string };

// Orden fijo: siempre se muestran en esta secuencia (el color sigue al estado, nunca a la posición).
// Verde y rojo nunca quedan juntos: así se distinguen también con daltonismo rojo-verde.
export const BUS_STATUS: Record<BusStatus, StatusMeta> = {
  online: { label: 'En línea', tone: 'success', icon: CircleCheck, cssVar: '--color-success' },
  offline: { label: 'Sin señal', tone: 'danger', icon: WifiOff, cssVar: '--color-danger' },
  noGps: { label: 'Sin GPS', tone: 'warning', icon: SatelliteDish, cssVar: '--color-warning' },
  inactive: { label: 'Fuera de servicio', tone: 'neutral', icon: CirclePause, cssVar: '--color-text-secondary' },
};

export const BUS_STATUS_ORDER: BusStatus[] = ['online', 'noGps', 'offline', 'inactive'];

export const getBusStatus = (bus: Bus): BusStatus => {
  if (!bus.is_active) return 'inactive';
  if (!bus.gps_devices) return 'noGps';
  return bus.is_online ? 'online' : 'offline';
};
