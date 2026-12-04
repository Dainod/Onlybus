import api from './api';
import type { AdminUser, ApiItem } from '@/types';

type LoginResponse = { token: string; user: AdminUser };

export const authService = {
  login: (email: string, password: string) =>
    api.post<LoginResponse>('/auth/login', { email, password }).then((r) => r.data),

  // Valida el token contra la BD (checkAdmin): rol admin y cuenta activa
  me: () => api.get<ApiItem<AdminUser>>('/admin/me').then((r) => r.data.data),
};
