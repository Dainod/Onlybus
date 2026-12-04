import type { LucideIcon } from 'lucide-react';

export type ChartSegment = {
  key: string;
  label: string;
  value: number;
  // Siempre una variable del tema, p. ej. 'var(--color-success)'
  color: string;
  icon?: LucideIcon;
};

export type ChartTable = {
  headers: string[];
  rows: (string | number)[][];
};
