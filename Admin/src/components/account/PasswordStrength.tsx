import type { CSSProperties } from 'react';
import { Check, X } from 'lucide-react';
import { passwordChecks } from '@/utils/validation';
import './account.css';

const LEVELS = [
  { label: 'Muy débil', color: '--color-danger' },
  { label: 'Débil', color: '--color-danger' },
  { label: 'Aceptable', color: '--color-warning' },
  { label: 'Buena', color: '--color-success' },
  { label: 'Excelente', color: '--color-success' },
];

export default function PasswordStrength({ password }: { password: string }) {
  if (!password) return null;

  const checks = passwordChecks(password);
  const score = checks.filter((c) => c.ok).length;
  const level = LEVELS[Math.max(score - 1, 0)];
  const style = { '--strength-color': `var(${level.color})` } as CSSProperties;

  return (
    <div className="strength" style={style}>
      <div className="strength__meter">
        {LEVELS.map((_, i) => (
          <span key={i} className={`strength__bar ${i < score ? 'is-on' : ''}`} />
        ))}
      </div>
      <span className="strength__label">Seguridad: {level.label}</span>
      <ul className="strength__checks">
        {checks.map((c) => (
          <li key={c.label} className={c.ok ? 'is-ok' : ''}>
            {c.ok ? <Check size={13} strokeWidth={3} /> : <X size={13} strokeWidth={3} />}
            {c.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
