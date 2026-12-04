import { Clock, Lock, LogOut, MonitorSmartphone, ShieldCheck } from 'lucide-react';
import PasswordForm from '@/components/account/PasswordForm';
import ProfileCard from '@/components/account/ProfileCard';
import ProfileForm from '@/components/account/ProfileForm';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import PageHeader from '@/components/ui/PageHeader';
import { useAuth } from '@/context/AuthContext';
import '@/components/account/account.css';

export default function AccountPage() {
  const { user, logout } = useAuth();
  if (!user) return null;

  return (
    <>
      <PageHeader title="Mi cuenta" subtitle="Gestiona tus datos personales, tu contraseña y tu sesión." />

      <ProfileCard user={user} />

      <div className="grid-2">
        <ProfileForm />
        <PasswordForm />
      </div>

      <Card title="Sesión y seguridad" icon={ShieldCheck} actions={
        <Button variant="danger" size="sm" onClick={logout}>
          <LogOut size={15} />
          Cerrar sesión
        </Button>
      }>
        <ul className="session-list">
          <li>
            <Clock size={16} />
            Tu sesión de administrador dura 8 horas. Después tendrás que iniciar sesión de nuevo.
          </li>
          <li>
            <MonitorSmartphone size={16} />
            La sesión se cierra automáticamente al cerrar el navegador.
          </li>
          <li>
            <Lock size={16} />
            Si otro administrador te quita el rol o desactiva tu cuenta, perderás el acceso de inmediato.
          </li>
        </ul>
      </Card>
    </>
  );
}
