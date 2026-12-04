import { useState, type FormEvent } from 'react';
import { BellRing, BusFront, Radar, ShieldCheck } from 'lucide-react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import Alert from '@/components/ui/Alert';
import Button from '@/components/ui/Button';
import { Field, TextInput } from '@/components/ui/FormField';
import { useAuth } from '@/context/AuthContext';
import { getErrorMessage } from '@/utils/errors';
import './pages.css';

export default function LoginPage() {
  const { login, status } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (status === 'authenticated') return <Navigate to={from} replace />;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo iniciar sesión.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login">
      <aside className="login__hero">
        <div className="login__logo">
          <BusFront size={26} strokeWidth={2.4} />
        </div>
        <h1 className="login__hero-title">Toda tu flota, en un solo lugar.</h1>
        <p className="login__hero-text">Monitorea los buses en tiempo real, gestiona rutas y paradas y mantén informados a los pasajeros.</p>
        <ul className="login__features">
          <li>
            <Radar size={18} /> Ubicación GPS en vivo
          </li>
          <li>
            <BellRing size={18} /> Avisos para pasajeros
          </li>
          <li>
            <ShieldCheck size={18} /> Acceso solo para administradores
          </li>
        </ul>
      </aside>

      <main className="login__panel">
        <form className="login__card" onSubmit={handleSubmit}>
          <div className="login__brand">
            <h2 className="login__title">Bienvenido de nuevo</h2>
            <span className="muted">Inicia sesión con tu cuenta de administrador de OnlyBus.</span>
          </div>

          <Alert>{error}</Alert>

          <Field label="Correo electrónico">
            <TextInput
              type="email"
              autoComplete="username"
              placeholder="admin@onlybus.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus
            />
          </Field>

          <Field label="Contraseña">
            <TextInput
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </Field>

          <Button type="submit" loading={submitting} className="login__submit">
            Iniciar sesión
          </Button>
        </form>
      </main>
    </div>
  );
}
