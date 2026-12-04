import { useState, type FormEvent } from 'react';
import { KeyRound } from 'lucide-react';
import Alert from '@/components/ui/Alert';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { Field } from '@/components/ui/FormField';
import PasswordInput from '@/components/ui/PasswordInput';
import { useAction } from '@/hooks/useAction';
import { accountService } from '@/services/account.service';
import { validatePassword } from '@/utils/validation';
import PasswordStrength from './PasswordStrength';

const empty = { current: '', next: '', confirm: '' };

export default function PasswordForm() {
  const action = useAction();
  const [form, setForm] = useState(empty);
  const [formError, setFormError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSaved(false);
    const error =
      validatePassword(form.next) ?? (form.next !== form.confirm ? 'La confirmación no coincide con la nueva contraseña.' : null);
    setFormError(error);
    if (error) return;

    const ok = await action.run(() =>
      accountService.changePassword({ current_password: form.current, new_password: form.next }),
    );
    if (ok) {
      setForm(empty);
      setSaved(true);
    }
  };

  return (
    <Card title="Cambiar contraseña" icon={KeyRound}>
      <form className="form" onSubmit={submit}>
        <Alert>{formError ?? action.error}</Alert>
        {saved && <Alert tone="success">Contraseña actualizada. Úsala la próxima vez que inicies sesión.</Alert>}
        <Field label="Contraseña actual">
          <PasswordInput
            autoComplete="current-password"
            value={form.current}
            onChange={(e) => setForm({ ...form, current: e.target.value })}
            required
          />
        </Field>
        <Field label="Nueva contraseña">
          <PasswordInput
            autoComplete="new-password"
            value={form.next}
            onChange={(e) => setForm({ ...form, next: e.target.value })}
            required
          />
        </Field>
        <PasswordStrength password={form.next} />
        <Field label="Confirmar nueva contraseña">
          <PasswordInput
            autoComplete="new-password"
            value={form.confirm}
            onChange={(e) => setForm({ ...form, confirm: e.target.value })}
            required
          />
        </Field>
        <div className="form__actions">
          <Button type="submit" loading={action.pending}>
            Actualizar contraseña
          </Button>
        </div>
      </form>
    </Card>
  );
}
