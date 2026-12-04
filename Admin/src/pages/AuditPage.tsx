import { useState } from 'react';
import Alert from '@/components/ui/Alert';
import Badge from '@/components/ui/Badge';
import DataTable, { type Column } from '@/components/ui/DataTable';
import PageHeader from '@/components/ui/PageHeader';
import Pagination from '@/components/ui/Pagination';
import { ACTION_LABELS, ACTION_TONES } from '@/constants/audit';
import { useAsync } from '@/hooks/useAsync';
import { adminService } from '@/services/admin.service';
import type { AuditLog } from '@/types';
import { formatDateTime } from '@/utils/format';

const columns: Column<AuditLog>[] = [
  { key: 'date', header: 'Fecha', width: '190px', render: (l) => formatDateTime(l.created_at) },
  {
    key: 'user',
    header: 'Administrador',
    render: (l) => (l.users ? <div><strong>{l.users.name}</strong><div className="muted">{l.users.email}</div></div> : '—'),
  },
  {
    key: 'action',
    header: 'Acción',
    render: (l) => <Badge tone={ACTION_TONES[l.action ?? 'READ']}>{ACTION_LABELS[l.action ?? 'READ']}</Badge>,
  },
  { key: 'table', header: 'Tabla', render: (l) => <code>{l.target_table}</code> },
  { key: 'record', header: 'ID', render: (l) => l.record_id ?? '—' },
  { key: 'desc', header: 'Detalle', render: (l) => l.description },
];

export default function AuditPage() {
  const [page, setPage] = useState(1);
  const logs = useAsync(() => adminService.getAuditLogs(page), [page]);

  return (
    <>
      <PageHeader title="Auditoría" subtitle="Registro de todas las acciones realizadas por administradores." />
      <Alert>{logs.error}</Alert>
      <DataTable
        columns={columns}
        rows={logs.data?.data ?? null}
        rowKey={(l) => l.id}
        loading={logs.loading}
        emptyText="Aún no hay acciones registradas."
      />
      {logs.data && <Pagination page={logs.data.page} pageSize={logs.data.pageSize} total={logs.data.total} onChange={setPage} />}
    </>
  );
}
