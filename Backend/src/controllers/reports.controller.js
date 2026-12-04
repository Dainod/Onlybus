import { isEmailConfigured } from '../services/email.service.js';
import { getReportData } from '../services/reports/report.data.js';
import { reportFileName, sendReportEmail } from '../services/reports/report.email.js';
import { buildReportPdf } from '../services/reports/report.pdf.js';
import { WEEKLY_REPORT, getWeeklyRecipients } from '../services/reports/weeklyReport.job.js';
import { logAudit } from '../utils/audit.js';
import { isValidEmail, normalizeEmail } from '../utils/validation.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_RANGE_DAYS = 366;
const MAX_RECIPIENTS = 10;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

// Fechas "YYYY-MM-DD" en hora de Colombia (UTC-5, sin horario de verano).
// Por defecto: los últimos 7 días.
const parseRange = ({ from, to }) => {
  if ((from && !DATE_REGEX.test(from)) || (to && !DATE_REGEX.test(to))) {
    return { error: 'Las fechas deben tener el formato AAAA-MM-DD.' };
  }
  const end = to ? new Date(`${to}T23:59:59.999-05:00`) : new Date();
  const start = from ? new Date(`${from}T00:00:00-05:00`) : new Date(end.getTime() - 7 * DAY_MS);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return { error: 'Fecha inválida.' };
  if (start > end) return { error: 'La fecha inicial no puede ser posterior a la final.' };
  if (end - start > MAX_RANGE_DAYS * DAY_MS) return { error: `El rango máximo es de ${MAX_RANGE_DAYS} días.` };
  return { from: start, to: end };
};

// GET /api/admin/reports/pdf?from=AAAA-MM-DD&to=AAAA-MM-DD — descarga el PDF
export const downloadReportPdf = async (req, res) => {
  const range = parseRange(req.query);
  if (range.error) return res.status(400).json({ error: range.error });

  try {
    const pdf = await buildReportPdf(await getReportData(range));
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${reportFileName(range.from, range.to)}"`);
    return res.send(pdf);
  } catch (error) {
    console.error('[downloadReportPdf]', error);
    return res.status(500).json({ error: 'No se pudo generar el reporte.' });
  }
};

// POST /api/admin/reports/email — { recipients: string[], from?, to?, note? }
export const emailReport = async (req, res) => {
  const range = parseRange(req.body);
  if (range.error) return res.status(400).json({ error: range.error });

  const recipients = [...new Set((req.body.recipients ?? []).map(normalizeEmail).filter(Boolean))];
  if (!recipients.length) return res.status(400).json({ error: 'Agrega al menos un correo destinatario.' });
  if (recipients.length > MAX_RECIPIENTS) return res.status(400).json({ error: `Máximo ${MAX_RECIPIENTS} destinatarios por envío.` });
  const invalid = recipients.find((e) => !isValidEmail(e));
  if (invalid) return res.status(400).json({ error: `El correo "${invalid}" no es válido.` });

  const note = typeof req.body.note === 'string' ? req.body.note.trim().slice(0, 500) : '';

  if (!isEmailConfigured()) {
    return res.status(503).json({ error: 'El envío de correos no está configurado en el servidor (BREVO_API_KEY y MAIL_FROM_EMAIL).' });
  }

  try {
    await sendReportEmail({ recipients, ...range, note });
    await logAudit(req, {
      table: 'reports',
      action: 'CREATE',
      description: `Reporte enviado por correo a ${recipients.join(', ')}.`
    });
    return res.status(200).json({ ok: true, message: `Reporte enviado a ${recipients.length} destinatario(s).` });
  } catch (error) {
    console.error('[emailReport]', error);
    return res.status(502).json({ error: 'No se pudo enviar el correo. Revisa la configuración de Brevo.' });
  }
};

// GET /api/admin/reports/schedule — estado del correo y del envío semanal
export const getReportSchedule = (req, res) => {
  const recipients = getWeeklyRecipients();
  return res.status(200).json({
    ok: true,
    data: {
      emailConfigured: isEmailConfigured(),
      weekly: {
        enabled: recipients.length > 0,
        description: WEEKLY_REPORT.description,
        recipients
      }
    }
  });
};
