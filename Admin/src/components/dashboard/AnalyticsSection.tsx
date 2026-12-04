import {
  Activity,
  CircleCheck,
  CirclePause,
  CircleX,
  Heart,
  History,
  Link2Off,
  MapPin,
  Pencil,
  PieChart,
  Plus,
  Radio,
  Satellite,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserX,
  Users,
} from 'lucide-react';
import BarList from '@/components/charts/BarList';
import ChartCard from '@/components/charts/ChartCard';
import ColumnChart, { type ColumnDatum } from '@/components/charts/ColumnChart';
import DonutChart from '@/components/charts/DonutChart';
import type { ChartSegment, ChartTable } from '@/components/charts/types';
import { BUS_STATUS, BUS_STATUS_ORDER, getBusStatus } from '@/components/fleet/busStatus';
import Alert from '@/components/ui/Alert';
import Loader from '@/components/ui/Loader';
import { FLEET_REFRESH_MS } from '@/constants/config';
import { useAsync } from '@/hooks/useAsync';
import { adminService } from '@/services/admin.service';
import type { Bus, RouteStat } from '@/types';
import './dashboard.css';

const hourFmt = new Intl.DateTimeFormat('es-CO', { hour: 'numeric', hour12: false });
const hourLabel = (iso: string) => `${hourFmt.format(new Date(iso))}h`;

const percent = (value: number, total: number) => (total ? `${Math.round((value / total) * 100)}%` : '0%');

const donutTable = (segments: ChartSegment[]): ChartTable => {
  const total = segments.reduce((s, x) => s + x.value, 0);
  return {
    headers: ['Categoría', 'Cantidad', 'Porcentaje'],
    rows: segments.map((s) => [s.label, s.value, percent(s.value, total)]),
  };
};

const routeTable = (routes: RouteStat[], key: 'stops' | 'favorites', header: string): ChartTable => ({
  headers: ['Ruta', header],
  rows: routes.map((r) => [r.name, r[key]]),
});

const fleetSegments = (buses: Bus[]): ChartSegment[] => {
  const counts = { online: 0, offline: 0, noGps: 0, inactive: 0 };
  buses.forEach((b) => counts[getBusStatus(b)]++);
  return BUS_STATUS_ORDER.map((s) => ({
    key: s,
    label: BUS_STATUS[s].label,
    value: counts[s],
    color: `var(${BUS_STATUS[s].cssVar})`,
    icon: BUS_STATUS[s].icon,
  }));
};

export default function AnalyticsSection({ buses }: { buses: Bus[] | null }) {
  const { data, error } = useAsync(adminService.getAnalytics, [], { refreshMs: FLEET_REFRESH_MS });

  if (error) return <Alert>{error}</Alert>;
  if (!data) return <Loader text="Cargando gráficos…" />;

  const fleet = fleetSegments(buses ?? []);

  // Mismo orden que la flota: verde y rojo separados por el amarillo
  const gps: ChartSegment[] = [
    { key: 'transmitting', label: 'Transmitiendo', value: data.gpsStatus.transmitting, color: 'var(--color-success)', icon: Radio },
    { key: 'unassigned', label: 'Sin bus asignado', value: data.gpsStatus.unassigned, color: 'var(--color-warning)', icon: Link2Off },
    { key: 'silent', label: 'Sin reportar', value: data.gpsStatus.silent, color: 'var(--color-danger)', icon: CircleX },
    { key: 'inactive', label: 'Desactivados', value: data.gpsStatus.inactive, color: 'var(--color-text-secondary)', icon: CirclePause },
  ];

  const users: ChartSegment[] = [
    { key: 'active', label: 'Pasajeros activos', value: data.users.passengersActive, color: 'var(--color-primary)', icon: UserCheck },
    { key: 'admins', label: 'Administradores', value: data.users.admins, color: 'var(--color-secondary)', icon: ShieldCheck },
    { key: 'inactive', label: 'Pasajeros desactivados', value: data.users.passengersInactive, color: 'var(--color-text-secondary)', icon: UserX },
  ];

  const audit: ChartSegment[] = [
    { key: 'CREATE', label: 'Creaciones', value: data.audit.byAction.CREATE ?? 0, color: 'var(--color-success)', icon: Plus },
    { key: 'UPDATE', label: 'Ediciones', value: data.audit.byAction.UPDATE ?? 0, color: 'var(--color-primary)', icon: Pencil },
    { key: 'DELETE', label: 'Eliminaciones', value: data.audit.byAction.DELETE ?? 0, color: 'var(--color-danger)', icon: Trash2 },
  ];

  const hours: ColumnDatum[] = data.gpsByHour.map((h, i) => {
    const end = new Date(new Date(h.hour).getTime() + 3600_000).toISOString();
    return {
      key: h.hour,
      // Una etiqueta cada 4 horas para no saturar el eje
      tick: i % 4 === 0 ? hourLabel(h.hour) : '',
      label: `${hourLabel(h.hour)} – ${hourLabel(end)}`,
      value: h.count,
    };
  });
  const totalGps = hours.reduce((s, h) => s + h.value, 0);

  const stopsData = data.routes.byStops.map((r) => ({ key: r.id, label: r.name, value: r.stops }));
  const favData = data.routes.byFavorites.map((r) => ({ key: r.id, label: r.name, value: r.favorites }));

  return (
    <section className="analytics">
      <header className="analytics__header">
        <span className="analytics__icon">
          <PieChart size={18} />
        </span>
        <div>
          <h2 className="analytics__title">Análisis</h2>
          <p className="muted">Distribución y actividad del sistema. Pasa el mouse por los gráficos para ver el detalle.</p>
        </div>
      </header>

      <div className="chart-grid">
        <ChartCard title="Estado de la flota" icon={PieChart} subtitle="Buses registrados según su estado actual" table={donutTable(fleet)}>
          <DonutChart segments={fleet} unit="buses" />
        </ChartCard>
        <ChartCard
          title="Dispositivos GPS"
          icon={Satellite}
          subtitle={`Transmitiendo = reportó en los últimos ${data.onlineThresholdMin} min`}
          table={donutTable(gps)}
        >
          <DonutChart segments={gps} unit="dispositivos" />
        </ChartCard>
        <ChartCard title="Usuarios" icon={Users} subtitle="Cuentas por rol y estado" table={donutTable(users)}>
          <DonutChart segments={users} unit="usuarios" />
        </ChartCard>
      </div>

      <div className="chart-grid chart-grid--wide">
        <ChartCard
          title="Actividad GPS (últimas 24 h)"
          icon={Activity}
          subtitle={`${totalGps.toLocaleString('es-CO')} puntos recibidos, agrupados por hora`}
          table={{ headers: ['Hora', 'Puntos GPS'], rows: hours.map((h) => [h.label, h.value]) }}
        >
          <ColumnChart data={hours} unit="puntos" />
        </ChartCard>
        <ChartCard
          title="Acciones de administradores"
          icon={History}
          subtitle={`Últimos ${data.audit.windowDays} días`}
          table={donutTable(audit)}
        >
          <DonutChart segments={audit} unit="acciones" />
        </ChartCard>
      </div>

      <div className="grid-2">
        <ChartCard
          title="Paradas por ruta"
          icon={MapPin}
          subtitle="Rutas con más paradas"
          table={routeTable(data.routes.byStops, 'stops', 'Paradas')}
        >
          <BarList data={stopsData} unit="paradas" emptyText="Aún no hay paradas asignadas a rutas." />
        </ChartCard>
        <ChartCard
          title="Rutas favoritas"
          icon={Heart}
          subtitle="Rutas que más pasajeros guardaron"
          table={routeTable(data.routes.byFavorites, 'favorites', 'Favoritos')}
        >
          <BarList data={favData} unit="favoritos" color="var(--color-secondary)" emptyText="Ningún pasajero ha guardado rutas todavía." />
        </ChartCard>
      </div>

      <p className="analytics__note muted">
        <CircleCheck size={13} /> Los colores de estado se acompañan siempre de ícono, nombre y cantidad, y cada gráfico tiene su vista en tabla.
      </p>
    </section>
  );
}
