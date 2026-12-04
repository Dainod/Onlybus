import { useState, type FormEvent } from 'react';
import { Plus, Satellite } from 'lucide-react';
import BusStatusBadge from '@/components/fleet/BusStatusBadge';
import Alert from '@/components/ui/Alert';
import Badge, { StatusBadge } from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import DataTable, { type Column } from '@/components/ui/DataTable';
import { Field, Select, TextInput } from '@/components/ui/FormField';
import Modal from '@/components/ui/Modal';
import PageHeader from '@/components/ui/PageHeader';
import { useAction } from '@/hooks/useAction';
import { useAsync } from '@/hooks/useAsync';
import { adminService } from '@/services/admin.service';
import { routesService } from '@/services/routes.service';
import type { Bus, GpsDevice } from '@/types';
import { formatRelative } from '@/utils/format';
import './pages.css';

type BusForm = { id?: number; plate: string; is_active: boolean };

export default function BusesPage() {
  const buses = useAsync(adminService.getBuses);
  const devices = useAsync(adminService.getGpsDevices);
  const routes = useAsync(routesService.getAll);
  const action = useAction();

  const [busForm, setBusForm] = useState<BusForm | null>(null);
  const [gpsForm, setGpsForm] = useState<{ device_code: string; bus_id: string } | null>(null);
  const [routesFor, setRoutesFor] = useState<Bus | null>(null);
  const [routeToAssign, setRouteToAssign] = useState('');

  const reloadAll = () => Promise.all([buses.reload(), devices.reload()]);

  const closeModals = () => {
    setBusForm(null);
    setGpsForm(null);
    setRoutesFor(null);
    action.clearError();
  };

  const saveBus = async (e: FormEvent) => {
    e.preventDefault();
    if (!busForm) return;
    const payload = { plate: busForm.plate, is_active: busForm.is_active };
    const ok = await action.run(() =>
      busForm.id ? adminService.updateBus(busForm.id, payload) : adminService.createBus(payload),
    );
    if (ok) {
      closeModals();
      reloadAll();
    }
  };

  const deleteBus = async (bus: Bus) => {
    if (!window.confirm(`¿Eliminar el bus ${bus.plate}? Se borrarán su ubicación, GPS asociado y alertas.`)) return;
    if (await action.run(() => adminService.deleteBus(bus.id))) reloadAll();
  };

  const saveGps = async (e: FormEvent) => {
    e.preventDefault();
    if (!gpsForm) return;
    const ok = await action.run(() =>
      adminService.createGpsDevice({ device_code: gpsForm.device_code, bus_id: gpsForm.bus_id ? Number(gpsForm.bus_id) : null }),
    );
    if (ok) {
      closeModals();
      reloadAll();
    }
  };

  const updateGps = async (device: GpsDevice, data: { is_active?: boolean; bus_id?: number | null }) => {
    if (await action.run(() => adminService.updateGpsDevice(device.id, data))) reloadAll();
  };

  const assignRoute = async () => {
    if (!routesFor || !routeToAssign) return;
    if (await action.run(() => adminService.assignRoute(routesFor.id, Number(routeToAssign)))) {
      setRouteToAssign('');
      await buses.reload();
    }
  };

  const unassignRoute = async (routeId: number) => {
    if (!routesFor) return;
    if (await action.run(() => adminService.unassignRoute(routesFor.id, routeId))) await buses.reload();
  };

  // Mantener el modal de rutas sincronizado con los datos recargados
  const routesBus = routesFor ? buses.data?.find((b) => b.id === routesFor.id) ?? routesFor : null;
  const busesWithoutGps = (buses.data ?? []).filter((b) => !b.gps_devices);

  const busColumns: Column<Bus>[] = [
    { key: 'plate', header: 'Placa', render: (b) => <strong>{b.plate}</strong> },
    { key: 'status', header: 'Estado', render: (b) => <BusStatusBadge bus={b} /> },
    { key: 'gps', header: 'GPS', render: (b) => b.gps_devices?.device_code ?? <span className="muted">—</span> },
    {
      key: 'routes',
      header: 'Rutas',
      render: (b) => (
        <div className="chip-list">
          {b.bus_routes.length ? (
            b.bus_routes.map((r) => (
              <Badge key={r.id} tone="primary">
                {r.routes.name}
              </Badge>
            ))
          ) : (
            <span className="muted">Sin asignar</span>
          )}
        </div>
      ),
    },
    {
      key: 'actions',
      header: '',
      width: '250px',
      render: (b) => (
        <div className="row">
          <Button size="sm" variant="secondary" onClick={() => setRoutesFor(b)}>
            Rutas
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setBusForm({ id: b.id, plate: b.plate, is_active: Boolean(b.is_active) })}
          >
            Editar
          </Button>
          <Button size="sm" variant="danger" onClick={() => deleteBus(b)}>
            Eliminar
          </Button>
        </div>
      ),
    },
  ];

  const gpsColumns: Column<GpsDevice>[] = [
    { key: 'code', header: 'Código (IMEI)', render: (d) => <strong>{d.device_code}</strong> },
    { key: 'status', header: 'Estado', render: (d) => <StatusBadge active={d.is_active} /> },
    {
      key: 'bus',
      header: 'Bus asignado',
      render: (d) => (
        <Select
          value={d.bus_id ?? ''}
          onChange={(e) => updateGps(d, { bus_id: e.target.value ? Number(e.target.value) : null })}
          aria-label={`Bus del GPS ${d.device_code}`}
        >
          <option value="">Sin asignar</option>
          {d.buses && <option value={d.buses.id}>{d.buses.plate}</option>}
          {busesWithoutGps.map((b) => (
            <option key={b.id} value={b.id}>
              {b.plate}
            </option>
          ))}
        </Select>
      ),
    },
    { key: 'seen', header: 'Último dato', render: (d) => formatRelative(d.last_seen) },
    {
      key: 'actions',
      header: '',
      render: (d) => (
        <Button size="sm" variant={d.is_active ? 'danger' : 'secondary'} onClick={() => updateGps(d, { is_active: !d.is_active })}>
          {d.is_active ? 'Desactivar' : 'Activar'}
        </Button>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Buses y GPS"
        subtitle="Registra buses, asígnalos a rutas y vincula sus dispositivos de rastreo."
        actions={
          <>
            <Button variant="secondary" onClick={() => setGpsForm({ device_code: '', bus_id: '' })}>
              <Satellite size={16} />
              Registrar GPS
            </Button>
            <Button onClick={() => setBusForm({ plate: '', is_active: true })}>
              <Plus size={16} />
              Nuevo bus</Button>
          </>
        }
      />

      {!busForm && !gpsForm && !routesFor && <Alert>{action.error}</Alert>}
      <Alert>{buses.error ?? devices.error}</Alert>

      <Card title={`Buses (${buses.data?.length ?? 0})`}>
        <DataTable columns={busColumns} rows={buses.data} rowKey={(b) => b.id} loading={buses.loading} emptyText="No hay buses registrados." />
      </Card>

      <Card title={`Dispositivos GPS (${devices.data?.length ?? 0})`}>
        <DataTable
          columns={gpsColumns}
          rows={devices.data}
          rowKey={(d) => d.id}
          loading={devices.loading}
          emptyText="No hay dispositivos GPS registrados."
        />
      </Card>

      <Modal open={Boolean(busForm)} title={busForm?.id ? 'Editar bus' : 'Nuevo bus'} onClose={closeModals}>
        {busForm && (
          <form className="form" onSubmit={saveBus}>
            <Alert>{action.error}</Alert>
            <Field label="Placa">
              <TextInput value={busForm.plate} onChange={(e) => setBusForm({ ...busForm, plate: e.target.value })} required autoFocus />
            </Field>
            <Field label="Estado">
              <Select
                value={busForm.is_active ? '1' : '0'}
                onChange={(e) => setBusForm({ ...busForm, is_active: e.target.value === '1' })}
              >
                <option value="1">En servicio</option>
                <option value="0">Fuera de servicio</option>
              </Select>
            </Field>
            <div className="form__actions">
              <Button variant="secondary" onClick={closeModals}>
                Cancelar
              </Button>
              <Button type="submit" loading={action.pending}>
                Guardar
              </Button>
            </div>
          </form>
        )}
      </Modal>

      <Modal open={Boolean(gpsForm)} title="Registrar dispositivo GPS" onClose={closeModals}>
        {gpsForm && (
          <form className="form" onSubmit={saveGps}>
            <Alert>{action.error}</Alert>
            <Field label="Código del dispositivo (IMEI)">
              <TextInput
                value={gpsForm.device_code}
                onChange={(e) => setGpsForm({ ...gpsForm, device_code: e.target.value })}
                required
                autoFocus
              />
            </Field>
            <Field label="Bus (opcional)">
              <Select value={gpsForm.bus_id} onChange={(e) => setGpsForm({ ...gpsForm, bus_id: e.target.value })}>
                <option value="">Sin asignar</option>
                {busesWithoutGps.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.plate}
                  </option>
                ))}
              </Select>
            </Field>
            <div className="form__actions">
              <Button variant="secondary" onClick={closeModals}>
                Cancelar
              </Button>
              <Button type="submit" loading={action.pending}>
                Registrar
              </Button>
            </div>
          </form>
        )}
      </Modal>

      <Modal open={Boolean(routesBus)} title={`Rutas del bus ${routesBus?.plate ?? ''}`} onClose={closeModals}>
        {routesBus && (
          <div className="form">
            <Alert>{action.error}</Alert>
            <ul className="stop-list">
              {routesBus.bus_routes.length ? (
                routesBus.bus_routes.map((r) => (
                  <li key={r.id} className="stop-list__item">
                    <span className="stop-list__name">{r.routes.name}</span>
                    <Button size="sm" variant="danger" onClick={() => unassignRoute(r.route_id)}>
                      Quitar
                    </Button>
                  </li>
                ))
              ) : (
                <li className="muted">Este bus no tiene rutas asignadas.</li>
              )}
            </ul>
            <div className="toolbar">
              <Field label="Asignar ruta">
                <Select value={routeToAssign} onChange={(e) => setRouteToAssign(e.target.value)}>
                  <option value="">Selecciona una ruta…</option>
                  {(routes.data ?? [])
                    .filter((r) => !routesBus.bus_routes.some((br) => br.route_id === r.id))
                    .map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                </Select>
              </Field>
              <Button onClick={assignRoute} disabled={!routeToAssign} loading={action.pending}>
                Asignar
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
