import { useState, type FormEvent } from 'react';
import { UserPen } from 'lucide-react';
import Alert from '@/components/ui/Alert';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { Field, TextInput } from '@/components/ui/FormField';
import { useAuth } from '@/context/AuthContext';
import { useAction } from '@/hooks/useAction';
import { accountService } from '@/services/account.service';
import { isValidEmail } from '@/utils/validation';

export default function ProfileForm() {
  const { user, updateUser } = useAuth();
  const action = useAction();
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [saved, setSaved] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const dirty = name.trim() !== user?.name || email.trim().toLowerCase() !== user?.email;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSaved(false);
    if (!isValidEmail(email)) {
      setFormError('El correo electrónico no es válido.');
      return;
    }
    setFormError(null);
    const ok = await action.run(async () => {
      const updated = await accountService.updateProfile({ name: name.trim(), email: email.trim() });
      updateUser(updated);
      setName(updated.name);
      setEmail(updated.email);
    });
    setSaved(ok);
  };

  return (
    <Card title="Datos personales" icon={UserPen}>
      <form className="form" onSubmit={submit}>
        <Alert>{formError ?? action.error}</Alert>
        {saved && <Alert tone="success">Tus datos se guardaron correctamente.</Alert>}
        <Field label="Nombre completo">
          <TextInput value={name} onChange={(e) => setName(e.target.value)} maxLength={100} required />
        </Field>
        <Field label="Correo electrónico (con este inicias sesión)">
          <TextInput type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={100} required />
        </Field>
        <div className="form__actions">
          <Button type="submit" loading={action.pending} disabled={!dirty}>
            Guardar cambios
          </Button>
        </div>
      </form>
    </Card>
  );
}
