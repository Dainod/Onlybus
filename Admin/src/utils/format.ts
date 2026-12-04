const dateTime = new Intl.DateTimeFormat('es-CO', { dateStyle: 'medium', timeStyle: 'short' });
const relative = new Intl.RelativeTimeFormat('es', { numeric: 'auto' });

export const formatDateTime = (value?: string | null) => (value ? dateTime.format(new Date(value)) : '—');

export const formatRelative = (value?: string | null) => {
  if (!value) return 'Nunca';
  const diffSec = Math.round((new Date(value).getTime() - Date.now()) / 1000);
  const abs = Math.abs(diffSec);
  if (abs < 60) return relative.format(diffSec, 'second');
  if (abs < 3600) return relative.format(Math.round(diffSec / 60), 'minute');
  if (abs < 86400) return relative.format(Math.round(diffSec / 3600), 'hour');
  return relative.format(Math.round(diffSec / 86400), 'day');
};

export const formatNumber = (value: number) => value.toLocaleString('es-CO');

export const formatCoord = (value?: string | number | null) =>
  value === null || value === undefined ? '—' : Number(value).toFixed(5);
