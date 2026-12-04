import type { ReactNode } from 'react';
import './ui.css';

export type BadgeTone = 'success' | 'warning' | 'danger' | 'primary' | 'neutral';

export default function Badge({ tone = 'neutral', children }: { tone?: BadgeTone; children: ReactNode }) {
  return <span className={`badge badge--${tone}`}>{children}</span>;
}

export function StatusBadge({ active, on = 'Activo', off = 'Inactivo' }: { active: boolean | null; on?: string; off?: string }) {
  return <Badge tone={active ? 'success' : 'neutral'}>{active ? on : off}</Badge>;
}
