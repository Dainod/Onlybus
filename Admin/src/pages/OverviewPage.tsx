import {
  Activity,
  AlertTriangle,
  Bell,
  Bus,
  Heart,
  History,
  Map as MapIcon,
  Route,
  Satellite,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import AnalyticsSection from '@/components/dashboard/AnalyticsSection';
import BusStatusBadge from '@/components/fleet/BusStatusBadge';
import FleetLegend from '@/components/fleet/FleetLegend';
import FleetMap from '@/components/fleet/FleetMap';
import WelcomeBanner from '@/components/fleet/WelcomeBanner';
import Alert from '@/components/ui/Alert';
import Badge from '@/components/ui/Badge';
import Card from '@/components/ui/Card';
import DataTable, { type Column } from '@/components/ui/DataTable';
import Loader from '@/components/ui/Loader';
import StatCard, { StatGrid } from '@/components/ui/StatCard';
import { ACTION_LABELS, ACTION_TONES } from '@/constants/audit';
import { FLEET_REFRESH_MS } from '@/constants/config';
import { useAsync } from '@/hooks/useAsync';
import { adminService } from '@/services/admin.service';
import type { AuditLog, Bus as BusType } from '@/types';
import { formatDateTime, formatRelative } from '@/utils/format';

const attentionColumns: Column<BusType>[] = [
  { key: 'plate', header: 'Placa', render: (b) => <strong>{b.plate}</strong> },
  { key: 'status', header: 'Estado', render: (b) => <BusStatusBadge bus={b} /> },
  { key: 'last', header: 'Último reporte', render: (b) => formatRelative(b.bus_current_location?.updated_at) },
];

const activityColumns: Column<AuditLog>[] = [
  {
    key: 'action',
    header: 'Acción',
    render: (l) => <Badge tone={ACTION_TONES[l.action ?? 'READ']}>{ACTION_LABELS[l.action ?? 'READ']}</Badge>,
  },
  { key: 'desc', header: 'Detalle', render: (l) => l.description },
  { key: 'date', header: 'Fecha', render: (l) => formatDateTime(l.created_at) },
];

export default function OverviewPage() {
  const stats = useAsync(adminService.getStats, [], { refreshMs: FLEET_REFRESH_MS });
  const buses = useAsync(adminService.getBuses, [], { refreshMs: FLEET_REFRESH_MS });
  const activity = useAsync(() => adminService.getAuditLogs(1));

  const s = stats.data;
  // Buses en servicio que no están transmitiendo: lo primero que debe revisar un admin
  const needsAttention = (buses.data ?? []).filter((b) => b.is_active && (!b.gps_devices || !b.is_online));

  return (
    <>
      <WelcomeBanner stats={s} />

      <Alert>{stats.error}</Alert>

      {!s ? (
        <Loader />
      ) : (
        <StatGrid>
          <StatCard
            label="Buses en línea"
            value={s.buses.online}
            hint={`de ${s.buses.active} en servicio · ${s.buses.total} registrados`}
            accent="success"
            icon={Bus}
          />
          <StatCard label="Rutas" value={s.routes.total} hint={`${s.stops.total} paradas`} icon={Route} />
          <StatCard
            label="Usuarios"
            value={s.users.total}
            hint={`${s.users.active} activos · ${s.users.newLast24h} nuevos en 24 h`}
            accent="secondary"
            icon={Users}
          />
          <StatCard
            label="GPS activos"
            value={s.gpsDevices.active}
            hint={`de ${s.gpsDevices.total} dispositivos`}
            icon={Satellite}
          />
          <StatCard label="Puntos GPS (24 h)" value={s.tracking.last24h} hint="Registros recibidos" icon={Activity} />
          <StatCard label="Alertas activas" value={s.alerts.active} hint="Alertas de proximidad" accent="warning" icon={Bell} />
          <StatCard
            label="Favoritos"
            value={s.favorites.total}
            hint="Rutas guardadas por usuarios"
            accent="secondary"
            icon={Heart}
          />
          <StatCard
            label="Administradores"
            value={s.users.admins}
            hint="Con acceso a este panel"
            accent="danger"
            icon={ShieldCheck}
          />
        </StatGrid>
      )}

      <AnalyticsSection buses={buses.data} />

      <Card title="Mapa de la flota" icon={MapIcon} actions={<Link to="/flota">Ver detalle →</Link>}>
        <div className="stack">
          <FleetMap buses={buses.data ?? []} scrollWheelZoom={false} />
          {s && <FleetLegend thresholdMin={s.onlineThresholdMin} />}
        </div>
      </Card>

      <div className="grid-2">
        <Card title={`Requieren atención (${needsAttention.length})`} icon={AlertTriangle}>
          <DataTable
            columns={attentionColumns}
            rows={buses.data ? needsAttention : null}
            rowKey={(b) => b.id}
            loading={buses.loading}
            emptyText="🎉 Todos los buses en servicio están transmitiendo."
          />
        </Card>

        <Card title="Actividad reciente" icon={History} actions={<Link to="/auditoria">Ver todo →</Link>}>
          <DataTable
            columns={activityColumns}
            rows={activity.data?.data.slice(0, 8) ?? null}
            rowKey={(l) => l.id}
            loading={activity.loading}
            emptyText="Aún no hay acciones registradas."
          />
        </Card>
      </div>
    </>
  );
}
