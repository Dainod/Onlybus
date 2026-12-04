import api from './api';
import type { ApiItem } from '@/types';

export type ReportRange = { from: string; to: string };

export type ReportSchedule = {
  emailConfigured: boolean;
  weekly: { enabled: boolean; description: string; recipients: string[] };
};

const fileNameFrom = (disposition?: string) => disposition?.match(/filename="([^"]+)"/)?.[1] ?? 'reporte-onlybus.pdf';

export const reportsService = {
  // Descarga el PDF generado por el backend y lo guarda en el equipo
  downloadPdf: async (range: ReportRange) => {
    const response = await api.get<Blob>('/admin/reports/pdf', { params: range, responseType: 'blob' });
    const url = URL.createObjectURL(response.data);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileNameFrom(response.headers['content-disposition']);
    link.click();
    URL.revokeObjectURL(url);
  },

  sendEmail: (data: ReportRange & { recipients: string[]; note?: string }) =>
    api.post<{ ok: boolean; message: string }>('/admin/reports/email', data).then((r) => r.data),

  getSchedule: () => api.get<ApiItem<ReportSchedule>>('/admin/reports/schedule').then((r) => r.data.data),
};
