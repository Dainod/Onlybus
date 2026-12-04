import api from './api';
import type {
  Analytics,
  ApiItem,
  ApiList,
  ApiPage,
  AuditLog,
  Bus,
  GpsDevice,
  Role,
  RouteNotification,
  Stats,
  User,
} from '@/types';

export const adminService = {
  getStats: () => api.get<ApiItem<Stats>>('/admin/stats').then((r) => r.data.data),
  getAnalytics: () => api.get<ApiItem<Analytics>>('/admin/analytics').then((r) => r.data.data),

  // Buses
  getBuses: () => api.get<ApiList<Bus>>('/admin/buses').then((r) => r.data.data),
  createBus: (data: { plate: string; is_active?: boolean }) => api.post('/admin/buses', data),
  updateBus: (id: number, data: { plate?: string; is_active?: boolean }) => api.put(`/admin/buses/${id}`, data),
  deleteBus: (id: number) => api.delete(`/admin/buses/${id}`),
  assignRoute: (busId: number, routeId: number) => api.post(`/admin/buses/${busId}/routes`, { route_id: routeId }),
  unassignRoute: (busId: number, routeId: number) => api.delete(`/admin/buses/${busId}/routes/${routeId}`),

  // GPS
  getGpsDevices: () => api.get<ApiList<GpsDevice>>('/admin/gps-devices').then((r) => r.data.data),
  createGpsDevice: (data: { device_code: string; bus_id?: number | null }) => api.post('/admin/gps-devices', data),
  updateGpsDevice: (id: number, data: { is_active?: boolean; bus_id?: number | null }) =>
    api.put(`/admin/gps-devices/${id}`, data),

  // Usuarios
  getUsers: (params: { page?: number; search?: string; role_id?: number }) =>
    api.get<ApiPage<User>>('/admin/users', { params }).then((r) => r.data),
  createUser: (data: { name: string; email: string; password: string; role_id: number }) => api.post('/admin/users', data),
  updateUser: (id: number, data: { name?: string; email?: string; is_active?: boolean; role_id?: number }) =>
    api.patch(`/admin/users/${id}`, data),
  resetUserPassword: (id: number, newPassword: string) =>
    api.put(`/admin/users/${id}/password`, { new_password: newPassword }),
  getRoles: () => api.get<ApiItem<Role[]>>('/admin/roles').then((r) => r.data.data),

  // Notificaciones
  getNotifications: () => api.get<ApiItem<RouteNotification[]>>('/admin/notifications').then((r) => r.data.data),
  createNotification: (data: { title: string; message: string; route_id?: number | null }) =>
    api.post('/admin/notifications', data),
  deleteNotification: (id: number) => api.delete(`/admin/notifications/${id}`),

  // Auditoría
  getAuditLogs: (page: number) =>
    api.get<ApiPage<AuditLog>>('/admin/audit-logs', { params: { page } }).then((r) => r.data),
};
