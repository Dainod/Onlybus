import { useState, type FormEvent } from 'react';
import { Plus } from 'lucide-react';
import Alert from '@/components/ui/Alert';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import DataTable, { type Column } from '@/components/ui/DataTable';
import { Field, Select, TextArea, TextInput } from '@/components/ui/FormField';
import Loader from '@/components/ui/Loader';
import Modal from '@/components/ui/Modal';
import PageHeader from '@/components/ui/PageHeader';
import { useAction } from '@/hooks/useAction';
import { useAsync } from '@/hooks/useAsync';
import { routesService } from '@/services/routes.service';
import { stopsService } from '@/services/stops.service';
import type { Route } from '@/types';
import { formatDateTime } from '@/utils/format';
import './pages.css';

type RouteForm = { id?: number; name: string; description: string };

export default function RoutesPage() {
  const routes = useAsync(routesService.getAll);
  const stops = useAsync(stopsService.getAll);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const detail = useAsync(() => (selectedId ? routesService.getById(selectedId) : Promise.resolve(null)), [selectedId]);
  const action = useAction();

  const [form, setForm] = useState<RouteForm | null>(null);
  const [stopToAdd, setStopToAdd] = useState('');

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!form) return;
    const payload = { name: form.name.trim(), description: form.description.trim() };
    const ok = await action.run(() => (form.id ? routesService.update(form.id, payload) : routesService.create(payload)));
    if (ok) {
      setForm(null);
      routes.reload();
      detail.reload();
    }
  };

  const remove = async (route: Route) => {
    if (!window.confirm(`¿Eliminar la ruta "${route.name}"? También se quitarán sus paradas, buses asignados y favoritos.`)) return;
    if (await action.run(() => routesService.remove(route.id))) {
      if (selectedId === route.id) setSelectedId(null);
      routes.reload();
    }
  };

  const route = detail.data;
  const assignedIds = new Set(route?.route_stops.map((rs) => rs.stop_id));
  const nextOrder = (route?.route_stops.reduce((max, rs) => Math.max(max, rs.stop_order), 0) ?? 0) + 1;

  const addStop = async () => {
    if (!route || !stopToAdd) return;
    if (await action.run(() => routesService.addStop(route.id, { stop_id: Number(stopToAdd), stop_order: nextOrder }))) {
      setStopToAdd('');
      detail.reload();
      routes.reload();
    }
  };

  const removeStop = async (stopId: number) => {
    if (!route) return;
    if (await action.run(() => routesService.removeStop(route.id, stopId))) {
      detail.reload();
      routes.reload();
    }
  };

  const columns: Column<Route>[] = [
    { key: 'name', header: 'Nombre', render: (r) => <strong>{r.name}</strong> },
    { key: 'desc', header: 'Descripción', render: (r) => r.description || <span className="muted">—</span> },
    { key: 'stops', header: 'Paradas', render: (r) => r._count?.route_stops ?? 0 },
    { key: 'created', header: 'Creada', render: (r) => formatDateTime(r.created_at) },
    {
      key: 'actions',
      header: '',
      width: '170px',
      render: (r) => (
        <div className="row" onClick={(e) => e.stopPropagation()}>
          <Button size="sm" variant="secondary" onClick={() => setForm({ id: r.id, name: r.name, description: r.description ?? '' })}>
            Editar
          </Button>
          <Button size="sm" variant="danger" onClick={() => remove(r)}>
            Eliminar
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Rutas"
        subtitle="Crea rutas y define el orden de sus paradas. Selecciona una ruta para ver su recorrido."
        actions={<Button onClick={() => setForm({ name: '', description: '' })}>
              <Plus size={16} />
              Nueva ruta</Button>}
      />

      {!form && <Alert>{action.error}</Alert>}
      <Alert>{routes.error}</Alert>

      <div className="split">
        <DataTable
          columns={columns}
          rows={routes.data}
          rowKey={(r) => r.id}
          loading={routes.loading}
          selectedKey={selectedId}
          onRowClick={(r) => setSelectedId(r.id)}
          emptyText="No hay rutas creadas."
        />

        <Card title={route ? `Recorrido: ${route.name}` : 'Recorrido'}>
          {!selectedId ? (
            <p className="muted">Selecciona una ruta para gestionar sus paradas.</p>
          ) : detail.loading && !route ? (
            <Loader />
          ) : route ? (
            <div className="stack">
              <ol className="stop-list">
                {route.route_stops.length ? (
                  route.route_stops.map((rs) => (
                    <li key={rs.id} className="stop-list__item">
                      <span className="stop-list__order">{rs.stop_order}</span>
                      <span className="stop-list__name">{rs.stops.name}</span>
                      <Button size="sm" variant="ghost" onClick={() => removeStop(rs.stop_id)}>
                        Quitar
                      </Button>
                    </li>
                  ))
                ) : (
                  <li className="muted">Esta ruta aún no tiene paradas.</li>
                )}
              </ol>
              <div className="toolbar">
                <Field label={`Agregar parada (orden ${nextOrder})`}>
                  <Select value={stopToAdd} onChange={(e) => setStopToAdd(e.target.value)}>
                    <option value="">Selecciona una parada…</option>
                    {(stops.data ?? [])
                      .filter((s) => !assignedIds.has(s.id))
                      .map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                  </Select>
                </Field>
                <Button onClick={addStop} disabled={!stopToAdd} loading={action.pending}>
                  Agregar
                </Button>
              </div>
            </div>
          ) : (
            <Alert>{detail.error}</Alert>
          )}
        </Card>
      </div>

      <Modal open={Boolean(form)} title={form?.id ? 'Editar ruta' : 'Nueva ruta'} onClose={() => setForm(null)}>
        {form && (
          <form className="form" onSubmit={save}>
            <Alert>{action.error}</Alert>
            <Field label="Nombre">
              <TextInput value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} maxLength={100} required autoFocus />
            </Field>
            <Field label="Descripción">
              <TextArea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </Field>
            <div className="form__actions">
              <Button variant="secondary" onClick={() => setForm(null)}>
                Cancelar
              </Button>
              <Button type="submit" loading={action.pending}>
                Guardar
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}
