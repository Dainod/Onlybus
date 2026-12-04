export const greeting = (date = new Date()) => {
  const h = date.getHours();
  if (h < 12) return 'Buenos días';
  if (h < 19) return 'Buenas tardes';
  return 'Buenas noches';
};

export const firstName = (name?: string | null) => name?.trim().split(/\s+/)[0] ?? '';

export const initials = (name?: string | null) =>
  (name ?? '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

const longDate = new Intl.DateTimeFormat('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });
export const todayLabel = (date = new Date()) => {
  const label = longDate.format(date);
  return label.charAt(0).toUpperCase() + label.slice(1);
};
