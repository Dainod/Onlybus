import { useState, type FormEvent } from 'react';
import { CalendarClock, CalendarRange, Download, Mail, Send, X } from 'lucide-react';
import Alert from '@/components/ui/Alert';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { Field, TextArea, TextInput } from '@/components/ui/FormField';
import PageHeader from '@/components/ui/PageHeader';
import { useAction } from '@/hooks/useAction';
import { useAsync } from '@/hooks/useAsync';
import { reportsService } from '@/services/reports.service';
import { isValidEmail } from '@/utils/validation';
import './pages.css';

const MAX_RECIPIENTS = 10;

// Fecha local en formato AAAA-MM-DD (lo que esperan los <input type="date">)
const isoDay = (d: Date) => new Intl.DateTimeFormat('en-CA').format(d);
const daysAgo = (n: number) => isoDay(new Date(Date.now() - n * 24 * 60 * 60 * 1000));
const startOfMonth = () => {
  const now = new Date();
  return isoDay(new Date(now.getFullYear(), now.getMonth(), 1));
};

const PRESETS = [
  { label: 'Últimos 7 días', from: () => daysAgo(7) },
  { label: 'Últimos 30 días', from: () => daysAgo(30) },
  { label: 'Este mes', from: startOfMonth },
];

export default function ReportsPage() {
  const schedule = useAsync(reportsService.getSchedule);
  const download = useAction();
  const send = useAction();

  const [range, setRange] = useState({ from: daysAgo(7), to: isoDay(new Date()) });
  const [recipientInput, setRecipientInput] = useState('');
  const [recipients, setRecipients] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [sentMessage, setSentMessage] = useState<string | null>(null);

  const rangeError = range.from > range.to ? 'La fecha inicial no puede ser posterior a la final.' : null;

  // Agrega uno o varios correos (separados por coma, espacio o punto y coma)
  const addRecipients = () => {
    const candidates = recipientInput.split(/[\s,;]+/).map((e) => e.trim().toLowerCase()).filter(Boolean);
    if (!candidates.length) return;
    const invalid = candidates.find((e) => !isValidEmail(e));
    if (invalid) {
      setFormError(`"${invalid}" no es un correo válido.`);
      return;
    }
    const next = [...new Set([...recipients, ...candidates])];
    if (next.length > MAX_RECIPIENTS) {
      setFormError(`Máximo ${MAX_RECIPIENTS} destinatarios por envío.`);
      return;
    }
    setRecipients(next);
    setRecipientInput('');
    setFormError(null);
  };

  const submitEmail = async (e: FormEvent) => {
    e.preventDefault();
    setSentMessage(null);
    // Incluye lo que quedó escrito sin presionar "Agregar"
    const pending = recipientInput.split(/[\s,;]+/).map((x) => x.trim().toLowerCase()).filter(Boolean);
    const invalid = pending.find((x) => !isValidEmail(x));
    if (invalid) {
      setFormError(`"${invalid}" no es un correo válido.`);
      return;
    }
    const all = [...new Set([...recipients, ...pending])];
    if (!all.length) {
      setFormError('Agrega al menos un correo destinatario.');
      return;
    }
    if (all.length > MAX_RECIPIENTS) {
      setFormError(`Máximo ${MAX_RECIPIENTS} destinatarios por envío.`);
      return;
    }
    setFormError(null);
    setRecipients(all);
    setRecipientInput('');

    let message = '';
    const ok = await send.run(async () => {
      message = (await reportsService.sendEmail({ ...range, recipients: all, note: note.trim() || undefined })).message;
    });
    if (ok) {
      setSentMessage(message);
      setNote('');
    }
  };

  const emailConfigured = schedule.data?.emailConfigured;
  const weekly = schedule.data?.weekly;

  return (
    <>
      <PageHeader
        title="Reportes"
        subtitle="Genera el reporte en PDF (resumen general y auditoría) para descargarlo o enviarlo por correo."
      />

      <Card title="Periodo del reporte" icon={CalendarRange}>
        <div className="stack">
          <div className="toolbar">
            <Field label="Desde">
              <TextInput type="date" value={range.from} max={range.to} onChange={(e) => setRange({ ...range, from: e.target.value })} />
            </Field>
            <Field label="Hasta">
              <TextInput type="date" value={range.to} max={isoDay(new Date())} onChange={(e) => setRange({ ...range, to: e.target.value })} />
            </Field>
            <div className="row">
              {PRESETS.map((p) => (
                <Button key={p.label} size="sm" variant="secondary" onClick={() => setRange({ from: p.from(), to: isoDay(new Date()) })}>
                  {p.label}
                </Button>
              ))}
            </div>
          </div>
          <p className="muted report-note">
            Los indicadores muestran el estado actual del sistema; los usuarios nuevos, los puntos GPS y la auditoría corresponden al periodo
            elegido.
          </p>
          <Alert>{rangeError ?? download.error}</Alert>
          <div>
            <Button onClick={() => download.run(() => reportsService.downloadPdf(range))} loading={download.pending} disabled={Boolean(rangeError)}>
              <Download size={16} />
              Descargar PDF
            </Button>
          </div>
        </div>
      </Card>

      <div className="grid-2">
        <Card title="Enviar por correo" icon={Mail}>
          <form className="form" onSubmit={submitEmail}>
            {emailConfigured === false && (
              <Alert tone="info">
                El envío de correos aún no está configurado en el servidor. Hay que definir <code>BREVO_API_KEY</code> y{' '}
                <code>MAIL_FROM_EMAIL</code> en el backend.
              </Alert>
            )}
            <Alert>{formError ?? send.error}</Alert>
            {sentMessage && <Alert tone="success">{sentMessage}</Alert>}

            <Field label="Destinatarios">
              <div className="row row--nowrap">
                <TextInput
                  type="text"
                  placeholder="correo@ejemplo.com"
                  value={recipientInput}
                  onChange={(e) => setRecipientInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ',') {
                      e.preventDefault();
                      addRecipients();
                    }
                  }}
                  style={{ flex: 1 }}
                />
                <Button variant="secondary" onClick={addRecipients}>
                  Agregar
                </Button>
              </div>
            </Field>

            {recipients.length > 0 && (
              <div className="chip-list">
                {recipients.map((r) => (
                  <span key={r} className="recipient-chip">
                    {r}
                    <button type="button" aria-label={`Quitar ${r}`} onClick={() => setRecipients(recipients.filter((x) => x !== r))}>
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <Field label="Mensaje (opcional)">
              <TextArea value={note} maxLength={500} onChange={(e) => setNote(e.target.value)} placeholder="Ej.: Reporte para la reunión del lunes." />
            </Field>

            <div className="form__actions">
              <Button type="submit" loading={send.pending} disabled={Boolean(rangeError) || emailConfigured === false}>
                <Send size={16} />
                Enviar reporte
              </Button>
            </div>
          </form>
        </Card>

        <Card title="Envío automático semanal" icon={CalendarClock}>
          {schedule.error ? (
            <Alert>{schedule.error}</Alert>
          ) : !weekly ? null : (
            <div className="stack">
              <div className="row">
                <Badge tone={weekly.enabled && emailConfigured ? 'success' : 'neutral'}>
                  {weekly.enabled && emailConfigured ? 'Activo' : 'Inactivo'}
                </Badge>
                <span className="muted">{weekly.description}</span>
              </div>
              {weekly.recipients.length > 0 ? (
                <div>
                  <span className="field__label">Destinatarios</span>
                  <div className="chip-list report-recipients">
                    {weekly.recipients.map((r) => (
                      <Badge key={r} tone="primary">
                        {r}
                      </Badge>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="muted report-note">No hay destinatarios configurados.</p>
              )}
              <Alert tone="info">
                Los destinatarios se configuran en el servidor con la variable <code>WEEKLY_REPORT_RECIPIENTS</code> (correos separados
                por coma). En el plan gratis de Render el servidor se duerme sin tráfico y el envío puede no ejecutarse.
              </Alert>
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
