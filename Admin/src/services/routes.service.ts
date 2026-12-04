import api from './api';
import type { Route, RouteDetail } from '@/types';

export const routesService = {
  getAll: () => api.get<{ routes: Route[] }>('/routes').then((r) => r.data.routes),
  getById: (id: number) => api.get<{ route: RouteDetail }>(`/routes/${id}`).then((r) => r.data.route),
  create: (data: { name: string; description?: string }) => api.post('/routes', data),
  update: (id: number, data: { name?: string; description?: string }) => api.put(`/routes/${id}`, data),
  remove: (id: number) => api.delete(`/routes/${id}`),
  addStop: (id: number, data: { stop_id: number; stop_order: number }) => api.post(`/routes/${id}/stops`, data),
  removeStop: (id: number, stopId: number) => api.delete(`/routes/${id}/stops/${stopId}`),
};
