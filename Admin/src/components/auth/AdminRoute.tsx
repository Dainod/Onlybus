import { Navigate, Outlet, useLocation } from 'react-router-dom';
import Loader from '@/components/ui/Loader';
import { ROLES } from '@/constants/roles';
import { useAuth } from '@/context/AuthContext';
import '@/components/layout/layout.css';

/**
 * Protege todas las páginas del Dashboard.
 * Solo deja pasar cuando el servidor confirmó (GET /admin/me) que el usuario es admin y está activo.
 * Esto es solo la capa visual: la seguridad real está en el middleware checkAdmin del backend.
 */
export default function AdminRoute() {
  const { status, user } = useAuth();
  const location = useLocation();

  if (status === 'checking') {
    return (
      <div className="fullscreen-center">
        <Loader text="Verificando sesión…" />
      </div>
    );
  }

  if (status !== 'authenticated' || user?.role_id !== ROLES.ADMIN) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}
