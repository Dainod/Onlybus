import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { ROLES } from '@/constants/roles';
import { setUnauthorizedHandler } from '@/services/api';
import { authService } from '@/services/auth.service';
import { session } from '@/services/session';
import type { AdminUser } from '@/types';

type AuthStatus = 'checking' | 'authenticated' | 'anonymous';

type AuthContextValue = {
  user: AdminUser | null;
  status: AuthStatus;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  // Actualiza los datos del admin en memoria tras editar su perfil
  updateUser: (user: AdminUser) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const NOT_ADMIN = 'Esta cuenta no tiene permisos de administrador.';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [status, setStatus] = useState<AuthStatus>(session.getToken() ? 'checking' : 'anonymous');

  const logout = useCallback(() => {
    session.clear();
    setUser(null);
    setStatus('anonymous');
  }, []);

  // Cualquier 401/403 del backend cierra la sesión
  useEffect(() => {
    setUnauthorizedHandler(logout);
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  // Al recargar la página, el token guardado se vuelve a validar contra el servidor
  useEffect(() => {
    if (!session.getToken()) return;
    authService
      .me()
      .then((me) => {
        setUser(me);
        setStatus('authenticated');
      })
      .catch(logout);
  }, [logout]);

  const login = useCallback(async (email: string, password: string) => {
    const { token, user: loggedUser } = await authService.login(email, password);

    // Primer filtro en el cliente: no guardar tokens de usuarios que no son admin
    if (loggedUser.role_id !== ROLES.ADMIN) {
      throw new Error(NOT_ADMIN);
    }

    session.setToken(token);
    try {
      // Validación definitiva en el servidor (checkAdmin)
      const me = await authService.me();
      setUser(me);
      setStatus('authenticated');
    } catch {
      session.clear();
      throw new Error(NOT_ADMIN);
    }
  }, []);

  const updateUser = useCallback((updated: AdminUser) => setUser(updated), []);

  const value = useMemo(
    () => ({ user, status, login, logout, updateUser }),
    [user, status, login, logout, updateUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
