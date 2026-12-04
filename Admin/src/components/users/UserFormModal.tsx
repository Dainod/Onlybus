import { useEffect, useState, type FormEvent } from 'react';
import PasswordStrength from '@/components/account/PasswordStrength';
import Alert from '@/components/ui/Alert';
import Button from '@/components/ui/Button';
import { Field, Select, TextInput } from '@/components/ui/FormField';
import Modal from '@/components/ui/Modal';
import PasswordInput from '@/components/ui/PasswordInput';
import { ROLES, ROLE_LABELS } from '@/constants/roles';
import { useAction } from '@/hooks/useAction';
import { adminService } from '@/services/admin.service';
import type { Role, User } from '@/types';
import { isValidEmail, validatePassword } from '@/utils/validation';

type UserFormModalProps = {
  open: boolean;
  // null = crear usuario nuevo
  user: User | null;
  roles: Role[];
  isSelf: boolean;
  onClose: () => void;
  onSaved: () => void;
};

type FormState = { name: string; email: string; password: string; role_id: number; is_active: boolean };

const blank: FormState = { name: '', email: '', password: '', role_id: ROLES.PASSENGER, is_active: true };

export default function UserFormModal({ open, user, roles, isSelf, onClose, onSaved }: UserFormModalProps) {
  const action = useAction();
  const [form, setForm] = useState<FormState>(blank);
  const [formError, setFormError] = useState<string | null>(null);
  const isNew = !user;

  useEffect(() => {
    if (!open) return;
    setFormError(null);
    action.clearError();
    setForm(
      user
        ? { name: user.name, email: user.email, password: '', role_id: user.role_id ?? ROLES.PASSENGER, is_active: Boolean(user.is_active) }
        : blank,
    );
  }, [open, user, action.clearError]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const error = !isValidEmail(form.email)
      ? 'El correo electrónico no es válido.'
      : isNew
        ? validatePassword(form.password)
        : null;
    setFormError(error);
    if (error) return;

    if (!isNew && user.role_id !== form.role_id && form.role_id === ROLES.ADMIN) {
      if (!window.confirm(`¿Convertir a ${form.name} en administrador? Tendrá acceso total al Dashboard.`)) return;
    }

    const ok = await action.run(() =>
      isNew
        ? adminService.createUser({ name: form.name.trim(), email: form.email.trim(), password: form.password, role_id: form.role_id })
        : adminService.updateUser(user.id, {
            name: form.name.trim(),
            email: form.email.trim(),
            // Tu propio rol y estado no se pueden cambiar (el backend también lo bloquea)
            ...(!isSelf && { role_id: form.role_id, is_active: form.is_active }),
          }),
    );
    if (ok) {
      onSaved();
      onClose();
    }
  };

  return (
    <Modal open={open} title={isNew ? 'Nuevo usuario' : `Editar a ${user.name}`} onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <Alert>{formError ?? action.error}</Alert>
        {isSelf && <Alert tone="info">Es tu cuenta: puedes cambiar nombre y correo, pero no tu rol ni tu estado.</Alert>}

        <Field label="Nombre completo">
          <TextInput value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} maxLength={100} required autoFocus />
        </Field>
        <Field label="Correo electrónico">
          <TextInput type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} maxLength={100} required />
        </Field>

        {isNew && (
          <>
            <Field label="Contraseña inicial">
              <PasswordInput
                autoComplete="new-password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
            </Field>
            <PasswordStrength password={form.password} />
          </>
        )}

        <div className="grid-2">
          <Field label="Rol">
            <Select
              value={form.role_id}
              disabled={isSelf}
              onChange={(e) => setForm({ ...form, role_id: Number(e.target.value) })}
            >
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {ROLE_LABELS[r.id] ?? r.name}
                </option>
              ))}
            </Select>
          </Field>
          {!isNew && (
            <Field label="Estado">
              <Select
                value={form.is_active ? '1' : '0'}
                disabled={isSelf}
                onChange={(e) => setForm({ ...form, is_active: e.target.value === '1' })}
              >
                <option value="1">Activo</option>
                <option value="0">Desactivado (no puede iniciar sesión)</option>
              </Select>
            </Field>
          )}
        </div>

        <div className="form__actions">
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" loading={action.pending}>
            {isNew ? 'Crear usuario' : 'Guardar cambios'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
