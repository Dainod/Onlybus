import api from './api';
import type { Stop } from '@/types';

type StopInput = { name: string; latitude: number; longitude: number };

export const stopsService = {
  getAll: () => api.get<{ stops: Stop[] }>('/stops').then((r) => r.data.stops),
  create: (data: StopInput) => api.post('/stops', data),
  update: (id: number, data: Partial<StopInput>) => api.put(`/stops/${id}`, data),
  remove: (id: number) => api.delete(`/stops/${id}`),
};
