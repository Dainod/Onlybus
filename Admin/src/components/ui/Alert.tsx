import type { ReactNode } from 'react';
import './ui.css';

type Tone = 'error' | 'info' | 'success';

export default function Alert({ tone = 'error', children }: { tone?: Tone; children: ReactNode }) {
  if (!children) return null;
  return (
    <div className={`alert alert--${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      {children}
    </div>
  );
}
