import { Colors } from '../../constants/colors.js';
import { sendEmail } from '../email.service.js';
import { getReportData } from './report.data.js';
import { buildReportPdf } from './report.pdf.js';

const TIME_ZONE = 'America/Bogota';
const dateFmt = new Intl.DateTimeFormat('es-CO', { dateStyle: 'long', timeZone: TIME_ZONE });
const isoDay = new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE });

const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const kpiCell = (label, value) => `
  <td style="padding:12px;border:1px solid ${Colors.border};border-radius:8px;background:${Colors.surface}">
    <div style="font-size:11px;color:${Colors.textSecondary};text-transform:uppercase">${label}</div>
    <div style="font-size:22px;font-weight:bold;color:${Colors.text}">${Number(value).toLocaleString('es-CO')}</div>
  </td>`;

const buildHtml = (data, note) => {
  const k = data.kpis;
  return `
  <div style="font-family:Arial,Helvetica,sans-serif;background:${Colors.background};padding:24px;color:${Colors.text}">
    <div style="max-width:620px;margin:0 auto;background:${Colors.surface};border-radius:12px;overflow:hidden;border:1px solid ${Colors.border}">
      <div style="background:${Colors.primary};color:${Colors.surface};padding:24px">
        <div style="font-size:22px;font-weight:bold">Reporte OnlyBus</div>
        <div style="font-size:13px;opacity:.9">${dateFmt.format(data.from)} – ${dateFmt.format(data.to)}</div>
      </div>
      <div style="padding:24px">
        ${note ? `<p style="margin:0 0 16px;color:${Colors.textSecondary}">${escapeHtml(note)}</p>` : ''}
        <table role="presentation" cellspacing="8" style="width:100%">
          <tr>${kpiCell('Buses en línea', k.busesOnline)}${kpiCell('Rutas', k.routes)}${kpiCell('Usuarios', k.usersTotal)}</tr>
          <tr>${kpiCell('Puntos GPS', k.gpsPoints)}${kpiCell('Alertas activas', k.alertsActive)}${kpiCell('Acciones admin', data.audit.total)}</tr>
        </table>
        <p style="margin:16px 0 0">El reporte completo (resumen, flota y auditoría) va adjunto en PDF.</p>
      </div>
    </div>
  </div>`;
};

export const reportFileName = (from, to) => `reporte-onlybus-${isoDay.format(from)}-a-${isoDay.format(to)}.pdf`;

/** Genera el reporte del rango y lo envía por correo con el PDF adjunto. */
export const sendReportEmail = async ({ recipients, from, to, note }) => {
  const data = await getReportData({ from, to });
  const pdf = await buildReportPdf(data);

  await sendEmail({
    to: recipients,
    subject: `Reporte OnlyBus · ${dateFmt.format(from)} – ${dateFmt.format(to)}`,
    html: buildHtml(data, note),
    attachments: [{ name: reportFileName(from, to), content: pdf }]
  });

  return { auditTotal: data.audit.total };
};
