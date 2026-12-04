import { useState } from 'react';
import BusStatusBadge from '@/components/fleet/BusStatusBadge';
import FleetLegend from '@/components/fleet/FleetLegend';
import FleetMap from '@/components/fleet/FleetMap';
import Alert from '@/components/ui/Alert';
import Badge from '@/components/ui/Badge';
import Card from '@/components/ui/Card';
import DataTable, { type Column } from '@/components/ui/DataTable';
import { Select } from '@/components/ui/FormField';
import PageHeader from '@/components/ui/PageHeader';
import { FLEET_REFRESH_MS } from '@/constants/config';
import { useAsync } from '@/hooks/useAsync';
import { adminService } from '@/services/admin.service';
import type { Bus } from '@/types';
import { formatCoord, formatDateTime, formatRelative } from '@/utils/format';
import '@/components/fleet/fleet.css';
import './pages.css';

type Filter = 'all' | 'online' | 'offline';

const columns: Column<Bus>[] = [
  { key: 'plate', header: 'Placa', render: (b) => <strong>{b.plate}</strong> },
  { key: 'status', header: 'Estado', render: (b) => <BusStatusBadge bus={b} /> },
  {
    key: 'routes',
    header: 'Rutas',
    render: (b) => (b.bus_routes.length ? b.bus_routes.map((r) => r.routes.name).join(', ') : <span className="muted">—</span>),
  },
  {
    key: 'speed',
    header: 'Velocidad',
    render: (b) => (b.bus_current_location ? `${Number(b.bus_current_location.speed ?? 0).toFixed(0)} km/h` : '—'),
  },
  { key: 'last', header: 'Último reporte', render: (b) => formatRelative(b.bus_current_location?.updated_at) },
];

export default function FleetPage() {
  const { data, loading, error } = useAsync(adminService.getBuses, [], { refreshMs: FLEET_REFRESH_MS });
  const stats = useAsync(adminService.getStats);
  const [filter, setFilter] = useState<Filter>('all');
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const buses = (data ?? []).filter((b) => (filter === 'all' ? true : filter === 'online' ? b.is_online : !b.is_online));
  const selected = data?.find((b) => b.id === selectedId) ?? null;
  const loc = selected?.bus_current_location;

  return (
    <>
      <PageHeader
        title="Flota en vivo"
        subtitle={`Ubicación actual de cada bus. Se actualiza cada ${FLEET_REFRESH_MS / 1000} s.`}
        actions={
          <Select value={filter} onChange={(e) => setFilter(e.target.value as Filter)} aria-label="Filtrar">
            <option value="all">Todos los buses</option>
            <option value="online">Solo en línea</option>
            <option value="offline">Solo sin señal</option>
          </Select>
        }
      />

      <Alert>{error}</Alert>

      <FleetMap buses={buses} selectedId={selectedId} onSelect={(b) => setSelectedId(b.id)} />
      {stats.data && <FleetLegend thresholdMin={stats.data.onlineThresholdMin} />}

      <div className="split">
        <DataTable
          columns={columns}
          rows={data ? buses : null}
          rowKey={(b) => b.id}
          loading={loading}
          selectedKey={selectedId}
          onRowClick={(b) => setSelectedId(b.id)}
          emptyText="No hay buses para este filtro."
        />

        <Card title={selected ? `Bus ${selected.plate}` : 'Detalle del bus'}>
          {!selected ? (
            <p className="muted">Selecciona un bus en el mapa o en la tabla.</p>
          ) : (
            <dl className="detail-list">
              <dt>Estado</dt>
              <dd>
                <BusStatusBadge bus={selected} />
              </dd>
              <dt>GPS</dt>
              <dd>{selected.gps_devices?.device_code ?? 'Sin dispositivo'}</dd>
              <dt>Latitud</dt>
              <dd>{formatCoord(loc?.latitude)}</dd>
              <dt>Longitud</dt>
              <dd>{formatCoord(loc?.longitude)}</dd>
              <dt>Velocidad</dt>
              <dd>{loc ? `${Number(loc.speed ?? 0).toFixed(1)} km/h` : '—'}</dd>
              <dt>Rumbo</dt>
              <dd>{loc?.heading != null ? `${loc.heading}°` : '—'}</dd>
              <dt>Último reporte</dt>
              <dd>{formatDateTime(loc?.updated_at)}</dd>
              <dt>Alertas</dt>
              <dd>{selected._count.proximity_alerts} configuradas por usuarios</dd>
              <dt>Rutas</dt>
              <dd className="chip-list">
                {selected.bus_routes.length
                  ? selected.bus_routes.map((r) => (
                      <Badge key={r.id} tone="primary">
                        {r.routes.name}
                      </Badge>
                    ))
                  : '—'}
              </dd>
            </dl>
          )}
        </Card>
      </div>
    </>
  );
}
