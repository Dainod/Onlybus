import cron from 'node-cron';
import { isEmailConfigured } from '../email.service.js';
import { sendReportEmail } from './report.email.js';

export const WEEKLY_REPORT = {
  cron: '0 8 * * 1', // lunes 8:00 a. m.
  timezone: 'America/Bogota',
  description: 'Cada lunes a las 8:00 a. m. (hora de Colombia), con los últimos 7 días'
};

// Destinatarios del envío automático: variable de entorno separada por comas
export const getWeeklyRecipients = () =>
  (process.env.WEEKLY_REPORT_RECIPIENTS ?? '')
    .split(',')
    .map((e) => e.trim())
    .filter(Boolean);

export const startWeeklyReportJob = () => {
  cron.schedule(
    WEEKLY_REPORT.cron,
    async () => {
      const recipients = getWeeklyRecipients();
      if (!recipients.length || !isEmailConfigured()) {
        console.log('[WeeklyReport] Omitido: no hay destinatarios o el correo no está configurado.');
        return;
      }
      try {
        const to = new Date();
        const from = new Date(to.getTime() - 7 * 24 * 60 * 60 * 1000);
        await sendReportEmail({ recipients, from, to, note: 'Este es el reporte semanal automático.' });
        console.log(`[WeeklyReport] Enviado a ${recipients.length} destinatario(s).`);
      } catch (error) {
        console.error('[WeeklyReport] Error al enviar:', error);
      }
    },
    { timezone: WEEKLY_REPORT.timezone }
  );

  console.log(`[WeeklyReport] Programado: ${WEEKLY_REPORT.description}.`);
};
