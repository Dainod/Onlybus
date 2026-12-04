import type { BadgeTone } from '@/components/ui/Badge';

export const ACTION_TONES: Record<string, BadgeTone> = {
  CREATE: 'success',
  UPDATE: 'primary',
  DELETE: 'danger',
  READ: 'neutral',
};

export const ACTION_LABELS: Record<string, string> = {
  CREATE: 'Creación',
  UPDATE: 'Edición',
  DELETE: 'Eliminación',
  READ: 'Consulta',
};
