import { useState, type FormEvent } from 'react';
import { Plus } from 'lucide-react';
import Alert from '@/components/ui/Alert';
import Button from '@/components/ui/Button';
import DataTable, { type Column } from '@/components/ui/DataTable';
import { Field, TextInput } from '@/components/ui/FormField';
import Modal from '@/components/ui/Modal';
import PageHeader from '@/components/ui/PageHeader';
import { useAction } from '@/hooks/useAction';
import { useAsync } from '@/hooks/useAsync';
import { stopsService } from '@/services/stops.service';
import type { Stop } from '@/types';
import { formatCoord } from '@/utils/format';
import './pages.css';

type StopForm = { id?: number; name: string; latitude: string; longitude: string };

const isValidCoord = (value: string, limit: number) => {
  const n = Number(value);
  return value.trim() !== '' && Number.isFinite(n) && Math.abs(n) <= limit;
};

export default function StopsPage() {
  const stops = useAsync(stopsService.getAll);
  const action = useAction();
  const [form, setForm] = useState<StopForm | null>(null);
  const [search, setSearch] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const closeForm = () => {
    setForm(null);
    setFormError(null);
    action.clearError();
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!form) return;
    if (!isValidCoord(form.latitude, 90) || !isValidCoord(form.longitude, 180)) {
      setFormError('Latitud debe estar entre -90 y 90, y longitud entre -180 y 180.');
      return;
    }
    setFormError(null);
    const payload = { name: form.name.trim(), latitude: Number(form.latitude), longitude: Number(form.longitude) };
    const ok = await action.run(() => (form.id ? stopsService.update(form.id, payload) : stopsService.create(payload)));
    if (ok) {
      closeForm();
      stops.reload();
    }
  };

  const remove = async (stop: Stop) => {
    if (!window.confirm(`¿Eliminar la parada "${stop.name}"? Se quitará de todas las rutas y alertas.`)) return;
    if (await action.run(() => stopsService.remove(stop.id))) stops.reload();
  };

  const term = search.trim().toLowerCase();
  const rows = stops.data?.filter((s) => s.name.toLowerCase().includes(term)) ?? null;

  const columns: Column<Stop>[] = [
    { key: 'id', header: 'ID', width: '70px', render: (s) => s.id },
    { key: 'name', header: 'Nombre', render: (s) => <strong>{s.name}</strong> },
    { key: 'lat', header: 'Latitud', render: (s) => formatCoord(s.latitude) },
    { key: 'lng', header: 'Longitud', render: (s) => formatCoord(s.longitude) },
    {
      key: 'actions',
      header: '',
      width: '170px',
      render: (s) => (
        <div className="row">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setForm({ id: s.id, name: s.name, latitude: String(Number(s.latitude)), longitude: String(Number(s.longitude)) })}
          >
            Editar
          </Button>
          <Button size="sm" variant="danger" onClick={() => remove(s)}>
            Eliminar
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Paradas"
        subtitle={`${stops.data?.length ?? 0} paradas registradas.`}
        actions={
          <>
            <TextInput placeholder="Buscar parada…" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Buscar parada" />
            <Button onClick={() => setForm({ name: '', latitude: '', longitude: '' })}>
              <Plus size={16} />
              Nueva parada</Button>
          </>
        }
      />

      {!form && <Alert>{action.error}</Alert>}
      <Alert>{stops.error}</Alert>

      <DataTable columns={columns} rows={rows} rowKey={(s) => s.id} loading={stops.loading} emptyText="No se encontraron paradas." />

      <Modal open={Boolean(form)} title={form?.id ? 'Editar parada' : 'Nueva parada'} onClose={closeForm}>
        {form && (
          <form className="form" onSubmit={save}>
            <Alert>{formError ?? action.error}</Alert>
            <Field label="Nombre">
              <TextInput value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} maxLength={100} required autoFocus />
            </Field>
            <div className="grid-2">
              <Field label="Latitud">
                <TextInput inputMode="decimal" value={form.latitude} onChange={(e) => setForm({ ...form, latitude: e.target.value })} required />
              </Field>
              <Field label="Longitud">
                <TextInput inputMode="decimal" value={form.longitude} onChange={(e) => setForm({ ...form, longitude: e.target.value })} required />
              </Field>
            </div>
            <div className="form__actions">
              <Button variant="secondary" onClick={closeForm}>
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
