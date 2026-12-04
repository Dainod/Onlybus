import { useEffect, useState } from 'react';
import { KeyRound, Pencil, Power, UserPlus } from 'lucide-react';
import ResetPasswordModal from '@/components/users/ResetPasswordModal';
import UserFormModal from '@/components/users/UserFormModal';
import Alert from '@/components/ui/Alert';
import Badge, { StatusBadge } from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import DataTable, { type Column } from '@/components/ui/DataTable';
import { Field, Select, TextInput } from '@/components/ui/FormField';
import PageHeader from '@/components/ui/PageHeader';
import Pagination from '@/components/ui/Pagination';
import { ROLES, ROLE_LABELS } from '@/constants/roles';
import { useAuth } from '@/context/AuthContext';
import { useAction } from '@/hooks/useAction';
import { useAsync } from '@/hooks/useAsync';
import { adminService } from '@/services/admin.service';
import { authService } from '@/services/auth.service';
import type { User } from '@/types';
import { formatDateTime } from '@/utils/format';
import { initials } from '@/utils/greeting';
import './pages.css';

// undefined = modal cerrado, null = crear usuario, User = editar
type EditTarget = User | null | undefined;

export default function UsersPage() {
  const { user: me, updateUser } = useAuth();
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [roleId, setRoleId] = useState('');
  const [editing, setEditing] = useState<EditTarget>(undefined);
  const [resetting, setResetting] = useState<User | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Espera a que el admin deje de escribir antes de consultar
  useEffect(() => {
    const id = window.setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => window.clearTimeout(id);
  }, [searchInput]);

  const users = useAsync(
    () => adminService.getUsers({ page, search: search || undefined, role_id: roleId ? Number(roleId) : undefined }),
    [page, search, roleId],
  );
  const roles = useAsync(adminService.getRoles);
  const action = useAction();

  const toggleActive = async (u: User) => {
    const text = u.is_active
      ? `¿Desactivar la cuenta de ${u.name}? No podrá iniciar sesión.`
      : `¿Reactivar la cuenta de ${u.name}?`;
    if (!window.confirm(text)) return;
    if (await action.run(() => adminService.updateUser(u.id, { is_active: !u.is_active }))) {
      setNotice(`Cuenta de ${u.name} ${u.is_active ? 'desactivada' : 'reactivada'}.`);
      users.reload();
    }
  };

  const roleLabel = (id: number | null) => (id ? ROLE_LABELS[id] ?? roles.data?.find((r) => r.id === id)?.name : '—');

  const columns: Column<User>[] = [
    {
      key: 'name',
      header: 'Usuario',
      render: (u) => (
        <div className="user-cell">
          <span className={`user-cell__avatar ${u.role_id === ROLES.ADMIN ? 'is-admin' : ''}`}>{initials(u.name)}</span>
          <div>
            <strong>{u.name}</strong>
            {u.id === me?.id && <span className="muted"> (tú)</span>}
            <div className="muted">{u.email}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Rol',
      render: (u) => <Badge tone={u.role_id === ROLES.ADMIN ? 'danger' : 'primary'}>{roleLabel(u.role_id)}</Badge>,
    },
    { key: 'status', header: 'Estado', render: (u) => <StatusBadge active={u.is_active} /> },
    {
      key: 'activity',
      header: 'Actividad',
      render: (u) => (
        <span className="muted">
          {u._count.favorites} fav. · {u._count.proximity_alerts} alertas
        </span>
      ),
    },
    { key: 'created', header: 'Registro', render: (u) => formatDateTime(u.created_at) },
    {
      key: 'actions',
      header: '',
      width: '340px',
      render: (u) => {
        const isSelf = u.id === me?.id;
        return (
          <div className="row row--nowrap">
            <Button size="sm" variant="secondary" onClick={() => setEditing(u)}>
              <Pencil size={13} />
              Editar
            </Button>
            {!isSelf && (
              <>
                <Button size="sm" variant="secondary" onClick={() => setResetting(u)}>
                  <KeyRound size={13} />
                  Contraseña
                </Button>
                <Button size="sm" variant={u.is_active ? 'danger' : 'secondary'} onClick={() => toggleActive(u)}>
                  <Power size={13} />
                  {u.is_active ? 'Desactivar' : 'Activar'}
                </Button>
              </>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <>
      <PageHeader
        title="Usuarios"
        subtitle="Crea cuentas, edita sus datos, asigna roles y controla el acceso al sistema."
        actions={
          <Button onClick={() => setEditing(null)}>
            <UserPlus size={16} />
            Nuevo usuario
          </Button>
        }
      />

      <div className="toolbar">
        <Field label="Buscar">
          <TextInput placeholder="Nombre o correo…" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
        </Field>
        <Field label="Rol">
          <Select
            value={roleId}
            onChange={(e) => {
              setRoleId(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Todos</option>
            {(roles.data ?? []).map((r) => (
              <option key={r.id} value={r.id}>
                {ROLE_LABELS[r.id] ?? r.name}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      {notice && <Alert tone="success">{notice}</Alert>}
      <Alert>{action.error ?? users.error}</Alert>

      <DataTable
        columns={columns}
        rows={users.data?.data ?? null}
        rowKey={(u) => u.id}
        loading={users.loading}
        emptyText="No se encontraron usuarios."
      />

      {users.data && (
        <Pagination page={users.data.page} pageSize={users.data.pageSize} total={users.data.total} onChange={setPage} />
      )}

      <UserFormModal
        open={editing !== undefined}
        user={editing ?? null}
        roles={roles.data ?? []}
        isSelf={editing?.id === me?.id}
        onClose={() => setEditing(undefined)}
        onSaved={() => {
          setNotice(editing ? `Datos de ${editing.name} actualizados.` : 'Usuario creado correctamente.');
          users.reload();
          // Si me edité a mí mismo, refrescar el saludo y el menú superior
          if (editing?.id === me?.id) authService.me().then(updateUser).catch(() => {});
        }}
      />

      <ResetPasswordModal
        user={resetting}
        onClose={() => setResetting(null)}
        onDone={(u) => setNotice(`Contraseña de ${u.name} restablecida.`)}
      />
    </>
  );
}
