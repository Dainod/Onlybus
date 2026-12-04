import { useEffect, useState, type FormEvent } from 'react';
import PasswordStrength from '@/components/account/PasswordStrength';
import Alert from '@/components/ui/Alert';
import Button from '@/components/ui/Button';
import { Field } from '@/components/ui/FormField';
import Modal from '@/components/ui/Modal';
import PasswordInput from '@/components/ui/PasswordInput';
import { useAction } from '@/hooks/useAction';
import { adminService } from '@/services/admin.service';
import type { User } from '@/types';
import { validatePassword } from '@/utils/validation';

type ResetPasswordModalProps = {
  user: User | null;
  onClose: () => void;
  onDone: (user: User) => void;
};

export default function ResetPasswordModal({ user, onClose, onDone }: ResetPasswordModalProps) {
  const action = useAction();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    setPassword('');
    setConfirm('');
    setFormError(null);
    action.clearError();
  }, [user, action.clearError]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const error = validatePassword(password) ?? (password !== confirm ? 'La confirmación no coincide.' : null);
    setFormError(error);
    if (error) return;

    if (await action.run(() => adminService.resetUserPassword(user.id, password))) {
      onDone(user);
      onClose();
    }
  };

  return (
    <Modal open={Boolean(user)} title="Restablecer contraseña" onClose={onClose}>
      {user && (
        <form className="form" onSubmit={submit}>
          <Alert tone="info">
            Asignarás una contraseña nueva a <strong>{user.name}</strong> ({user.email}). Compártela por un canal seguro y
            pídele que la cambie al entrar.
          </Alert>
          <Alert>{formError ?? action.error}</Alert>
          <Field label="Nueva contraseña">
            <PasswordInput autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} required autoFocus />
          </Field>
          <PasswordStrength password={password} />
          <Field label="Confirmar contraseña">
            <PasswordInput autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
          </Field>
          <div className="form__actions">
            <Button variant="secondary" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" loading={action.pending}>
              Restablecer
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
