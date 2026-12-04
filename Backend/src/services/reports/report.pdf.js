import PDFDocument from 'pdfkit';
import { Colors } from '../../constants/colors.js';

const TIME_ZONE = 'America/Bogota';
const MARGIN = 40;
const FONT = 'Helvetica';
const FONT_BOLD = 'Helvetica-Bold';

const dateFmt = new Intl.DateTimeFormat('es-CO', { dateStyle: 'medium', timeZone: TIME_ZONE });
const dateTimeFmt = new Intl.DateTimeFormat('es-CO', { dateStyle: 'medium', timeStyle: 'short', timeZone: TIME_ZONE });
const fmtDate = (d) => (d ? dateFmt.format(new Date(d)) : '—');
const fmtDateTime = (d) => (d ? dateTimeFmt.format(new Date(d)) : '—');
const fmtNum = (n) => Number(n ?? 0).toLocaleString('es-CO');

// Mismo orden y colores que el Dashboard (verde y rojo nunca juntos)
const FLEET_STATUS = [
  { key: 'online', label: 'En línea', color: Colors.success },
  { key: 'noGps', label: 'Sin GPS', color: Colors.warning },
  { key: 'offline', label: 'Sin señal', color: Colors.danger },
  { key: 'inactive', label: 'Fuera de servicio', color: Colors.textSecondary }
];

const AUDIT_ACTIONS = [
  { key: 'CREATE', label: 'Creaciones', color: Colors.success },
  { key: 'UPDATE', label: 'Ediciones', color: Colors.primary },
  { key: 'DELETE', label: 'Eliminaciones', color: Colors.danger }
];

const statusLabel = (key) => FLEET_STATUS.find((s) => s.key === key)?.label ?? key;
const actionLabel = (key) => AUDIT_ACTIONS.find((a) => a.key === key)?.label ?? key ?? '—';

const contentWidth = (doc) => doc.page.width - MARGIN * 2;
const bottomLimit = (doc) => doc.page.height - MARGIN - 20;

const ensureSpace = (doc, height) => {
  if (doc.y + height > bottomLimit(doc)) doc.addPage();
};

const sectionTitle = (doc, title, subtitle) => {
  ensureSpace(doc, 60);
  doc.moveDown(0.8);
  doc.font(FONT_BOLD).fontSize(14).fillColor(Colors.text).text(title, MARGIN, doc.y);
  if (subtitle) doc.font(FONT).fontSize(9).fillColor(Colors.textSecondary).text(subtitle);
  doc.moveDown(0.5);
};

const header = (doc, data) => {
  doc.rect(0, 0, doc.page.width, 96).fill(Colors.primary);
  doc.font(FONT_BOLD).fontSize(22).fillColor(Colors.surface).text('Reporte OnlyBus', MARGIN, 28);
  doc
    .font(FONT)
    .fontSize(10)
    .fillColor(Colors.surface)
    .text(`Periodo: ${fmtDate(data.from)} – ${fmtDate(data.to)}`, MARGIN, 58)
    .text(`Generado: ${fmtDateTime(data.generatedAt)}`, MARGIN, 72);
  doc.y = 116;
};

// Rejilla de indicadores (4 por fila)
const kpiGrid = (doc, items) => {
  const cols = 4;
  const gap = 10;
  const w = (contentWidth(doc) - gap * (cols - 1)) / cols;
  const h = 58;

  // La fila se fija aparte: cada doc.text() mueve doc.y y desalinearía las tarjetas
  let rowY = doc.y;
  items.forEach((item, i) => {
    if (i % cols === 0) {
      if (i > 0) rowY += h + gap;
      doc.y = rowY;
      ensureSpace(doc, h);
      rowY = doc.y;
    }
    const x = MARGIN + (i % cols) * (w + gap);
    const y = rowY;
    doc.roundedRect(x, y, w, h, 6).fillAndStroke(Colors.surface, Colors.border);
    doc.rect(x, y + h - 3, w, 3).fill(item.color ?? Colors.primary);
    doc.font(FONT).fontSize(7.5).fillColor(Colors.textSecondary).text(item.label.toUpperCase(), x + 10, y + 9, { width: w - 20 });
    doc.font(FONT_BOLD).fontSize(18).fillColor(Colors.text).text(fmtNum(item.value), x + 10, y + 21, { width: w - 20 });
    if (item.hint) doc.font(FONT).fontSize(7).fillColor(Colors.textSecondary).text(item.hint, x + 10, y + 42, { width: w - 20 });
  });
  doc.y = rowY + h + gap;
  doc.x = MARGIN;
};

// Barra apilada parte-de-un-todo con separaciones de 2 px y leyenda con conteos
const stackedBar = (doc, parts) => {
  const total = parts.reduce((s, p) => s + p.value, 0);
  const width = contentWidth(doc);
  ensureSpace(doc, 60);
  const y = doc.y;

  if (total === 0) {
    doc.roundedRect(MARGIN, y, width, 14, 4).fill(Colors.border);
  } else {
    const visible = parts.filter((p) => p.value > 0);
    const gap = 2;
    const usable = width - gap * (visible.length - 1);
    let x = MARGIN;
    visible.forEach((p) => {
      const w = Math.max((p.value / total) * usable, 3);
      doc.roundedRect(x, y, w, 14, 3).fill(p.color);
      x += w + gap;
    });
  }

  let lx = MARGIN;
  const ly = y + 24;
  parts.forEach((p) => {
    const pct = total ? Math.round((p.value / total) * 100) : 0;
    const text = `${p.label}: ${fmtNum(p.value)} (${pct}%)`;
    doc.rect(lx, ly + 1, 8, 8).fill(p.color);
    doc.font(FONT).fontSize(8.5).fillColor(Colors.text).text(text, lx + 12, ly, { lineBreak: false });
    lx += 12 + doc.widthOfString(text) + 18;
  });
  doc.y = ly + 20;
  doc.x = MARGIN;
};

// Tabla con salto de página automático (repite el encabezado en cada página)
const table = (doc, columns, rows, emptyText) => {
  const width = contentWidth(doc);
  const totalWeight = columns.reduce((s, c) => s + c.weight, 0);
  const cols = columns.map((c) => ({ ...c, w: (c.weight / totalWeight) * width }));
  const pad = 5;

  const drawHeader = () => {
    const y = doc.y;
    doc.rect(MARGIN, y, width, 20).fill(Colors.background);
    let x = MARGIN;
    cols.forEach((c) => {
      doc.font(FONT_BOLD).fontSize(7.5).fillColor(Colors.textSecondary).text(c.header.toUpperCase(), x + pad, y + 7, { width: c.w - pad * 2, lineBreak: false });
      x += c.w;
    });
    doc.y = y + 20;
  };

  ensureSpace(doc, 50);
  drawHeader();

  if (!rows.length) {
    doc.font(FONT).fontSize(9).fillColor(Colors.textSecondary).text(emptyText, MARGIN, doc.y + 10, { width, align: 'center' });
    doc.y += 20;
    return;
  }

  rows.forEach((row, i) => {
    doc.font(FONT).fontSize(8.5);
    const cells = cols.map((c) => String(c.get(row) ?? '—'));
    const h = Math.max(...cells.map((text, j) => doc.heightOfString(text, { width: cols[j].w - pad * 2 }))) + pad * 2;

    if (doc.y + h > bottomLimit(doc)) {
      doc.addPage();
      drawHeader();
    }

    const y = doc.y;
    if (i % 2 === 1) doc.rect(MARGIN, y, width, h).fill(Colors.background);
    let x = MARGIN;
    cells.forEach((text, j) => {
      doc.font(cols[j].bold ? FONT_BOLD : FONT).fontSize(8.5).fillColor(Colors.text).text(text, x + pad, y + pad, { width: cols[j].w - pad * 2 });
      x += cols[j].w;
    });
    doc.moveTo(MARGIN, y + h).lineTo(MARGIN + width, y + h).lineWidth(0.5).strokeColor(Colors.border).stroke();
    doc.y = y + h;
  });
  doc.x = MARGIN;
};

const footer = (doc) => {
  const range = doc.bufferedPageRange();
  for (let i = range.start; i < range.start + range.count; i++) {
    doc.switchToPage(i);
    // Sin margen inferior para que escribir en el pie no cree páginas nuevas
    doc.page.margins.bottom = 0;
    const y = doc.page.height - MARGIN + 8;
    doc
      .font(FONT)
      .fontSize(8)
      .fillColor(Colors.textSecondary)
      .text('OnlyBus · Panel de administración', MARGIN, y, { lineBreak: false })
      .text(`Página ${i + 1} de ${range.count}`, MARGIN, y, { width: contentWidth(doc), align: 'right', lineBreak: false });
  }
};

/** Genera el PDF del reporte y lo devuelve como Buffer. */
export const buildReportPdf = (data) =>
  new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margins: { top: MARGIN, bottom: MARGIN, left: MARGIN, right: MARGIN },
      bufferPages: true,
      info: { Title: 'Reporte OnlyBus', Author: 'OnlyBus' }
    });
    const chunks = [];
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const k = data.kpis;
    header(doc, data);

    // ---------- Resumen general ----------
    sectionTitle(doc, 'Resumen general', 'Estado actual del sistema y actividad del periodo.');
    kpiGrid(doc, [
      { label: 'Buses en línea', value: k.busesOnline, hint: `de ${k.busesActive} en servicio · ${k.busesTotal} registrados`, color: Colors.success },
      { label: 'Rutas', value: k.routes, hint: `${fmtNum(k.stops)} paradas` },
      { label: 'Usuarios', value: k.usersTotal, hint: `${fmtNum(k.usersActive)} activos · ${fmtNum(k.admins)} admins`, color: Colors.secondary },
      { label: 'Nuevos usuarios', value: k.newUsers, hint: 'En el periodo', color: Colors.secondary },
      { label: 'GPS activos', value: k.gpsActive, hint: `de ${fmtNum(k.gpsTotal)} dispositivos` },
      { label: 'Puntos GPS', value: k.gpsPoints, hint: 'Recibidos en el periodo' },
      { label: 'Alertas activas', value: k.alertsActive, hint: 'Alertas de proximidad', color: Colors.warning },
      { label: 'Favoritos', value: k.favorites, hint: 'Rutas guardadas', color: Colors.secondary }
    ]);

    sectionTitle(doc, 'Estado de la flota', `En línea = reportó en los últimos ${data.onlineThresholdMin} minutos.`);
    stackedBar(doc, FLEET_STATUS.map((s) => ({ ...s, value: data.fleetCounts[s.key] })));
    table(
      doc,
      [
        { header: 'Placa', weight: 1.2, get: (b) => b.plate, bold: true },
        { header: 'Estado', weight: 1.4, get: (b) => statusLabel(b.status) },
        { header: 'GPS', weight: 1.4, get: (b) => b.gps ?? 'Sin dispositivo' },
        { header: 'Rutas', weight: 2.4, get: (b) => (b.routes.length ? b.routes.join(', ') : 'Sin asignar') },
        { header: 'Último reporte', weight: 1.8, get: (b) => fmtDateTime(b.lastReport) }
      ],
      data.fleet,
      'No hay buses registrados.'
    );

    // ---------- Auditoría ----------
    sectionTitle(doc, 'Auditoría', `${fmtNum(data.audit.total)} acciones de administradores en el periodo.`);
    stackedBar(doc, AUDIT_ACTIONS.map((a) => ({ ...a, value: data.audit.byAction[a.key] ?? 0 })));
    table(
      doc,
      [
        { header: 'Fecha', weight: 1.6, get: (r) => fmtDateTime(r.created_at) },
        { header: 'Administrador', weight: 1.8, get: (r) => r.users?.name ?? '—' },
        { header: 'Acción', weight: 1.1, get: (r) => actionLabel(r.action) },
        { header: 'Tabla', weight: 1.2, get: (r) => r.target_table },
        { header: 'Detalle', weight: 3.3, get: (r) => r.description }
      ],
      data.audit.rows,
      'No hubo acciones de administradores en este periodo.'
    );
    if (data.audit.truncated) {
      doc.moveDown(0.5);
      doc.font(FONT).fontSize(8).fillColor(Colors.textSecondary).text(`Se muestran las ${data.audit.rows.length} acciones más recientes de ${fmtNum(data.audit.total)}. El detalle completo está en la página Auditoría del panel.`);
    }

    footer(doc);
    doc.end();
  });
