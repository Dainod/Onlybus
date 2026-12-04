import api from './api';
import type { AdminUser, ApiItem } from '@/types';

export const accountService = {
  updateProfile: (data: { name: string; email: string }) =>
    api.put<ApiItem<AdminUser>>('/admin/me', data).then((r) => r.data.data),

  changePassword: (data: { current_password: string; new_password: string }) => api.put('/admin/me/password', data),
};
