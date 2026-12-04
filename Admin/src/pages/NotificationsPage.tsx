import { useState, type FormEvent } from 'react';
import Alert from '@/components/ui/Alert';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import DataTable, { type Column } from '@/components/ui/DataTable';
import { Field, Select, TextArea, TextInput } from '@/components/ui/FormField';
import PageHeader from '@/components/ui/PageHeader';
import { useAction } from '@/hooks/useAction';
import { useAsync } from '@/hooks/useAsync';
import { adminService } from '@/services/admin.service';
import { routesService } from '@/services/routes.service';
import type { RouteNotification } from '@/types';
import { formatDateTime } from '@/utils/format';
import './pages.css';

const emptyForm = { title: '', message: '', route_id: '' };

export default function NotificationsPage() {
  const notifications = useAsync(adminService.getNotifications);
  const routes = useAsync(routesService.getAll);
  const action = useAction();
  const [form, setForm] = useState(emptyForm);

  const publish = async (e: FormEvent) => {
    e.preventDefault();
    const ok = await action.run(() =>
      adminService.createNotification({
        title: form.title.trim(),
        message: form.message.trim(),
        route_id: form.route_id ? Number(form.route_id) : null,
      }),
    );
    if (ok) {
      setForm(emptyForm);
      notifications.reload();
    }
  };

  const remove = async (n: RouteNotification) => {
    if (!window.confirm(`¿Eliminar la notificación "${n.title}"?`)) return;
    if (await action.run(() => adminService.deleteNotification(n.id))) notifications.reload();
  };

  const columns: Column<RouteNotification>[] = [
    {
      key: 'title',
      header: 'Notificación',
      render: (n) => (
        <div>
          <strong>{n.title}</strong>
          <div className="muted">{n.message}</div>
        </div>
      ),
    },
    {
      key: 'route',
      header: 'Ruta',
      render: (n) => (n.routes ? <Badge tone="primary">{n.routes.name}</Badge> : <Badge>General</Badge>),
    },
    { key: 'date', header: 'Publicada', render: (n) => formatDateTime(n.created_at) },
    {
      key: 'actions',
      header: '',
      width: '100px',
      render: (n) => (
        <Button size="sm" variant="danger" onClick={() => remove(n)}>
          Eliminar
        </Button>
      ),
    },
  ];

  return (
    <>
      <PageHeader title="Notificaciones" subtitle="Avisos para los pasajeros: desvíos, retrasos o cambios en una ruta." />

      <div className="split">
        <DataTable
          columns={columns}
          rows={notifications.data}
          rowKey={(n) => n.id}
          loading={notifications.loading}
          emptyText="No se han publicado notificaciones."
        />

        <Card title="Nueva notificación">
          <form className="form" onSubmit={publish}>
            <Alert>{action.error ?? notifications.error}</Alert>
            <Field label="Título">
              <TextInput value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} maxLength={100} required />
            </Field>
            <Field label="Mensaje">
              <TextArea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required />
            </Field>
            <Field label="Ruta afectada">
              <Select value={form.route_id} onChange={(e) => setForm({ ...form, route_id: e.target.value })}>
                <option value="">General (todas las rutas)</option>
                {(routes.data ?? []).map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </Select>
            </Field>
            <div className="form__actions">
              <Button type="submit" loading={action.pending}>
                Publicar
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </>
  );
}
