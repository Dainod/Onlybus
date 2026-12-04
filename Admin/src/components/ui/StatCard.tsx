import type { CSSProperties, ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Colors } from '@shared/colors';
import { useCountUp } from '@/hooks/useCountUp';
import { formatNumber } from '@/utils/format';
import './ui.css';

type Accent = 'primary' | 'secondary' | 'success' | 'warning' | 'danger';

type StatCardProps = {
  label: string;
  value: number;
  hint?: ReactNode;
  accent?: Accent;
  icon?: LucideIcon;
};

export default function StatCard({ label, value, hint, accent = 'primary', icon: Icon }: StatCardProps) {
  const animated = useCountUp(value);
  const style = { '--stat-accent': Colors[accent] } as CSSProperties;

  return (
    <div className="stat" style={style}>
      <div className="stat__top">
        <span className="stat__label">{label}</span>
        {Icon && (
          <span className="stat__icon">
            <Icon size={18} strokeWidth={2.2} />
          </span>
        )}
      </div>
      <span className="stat__value">{formatNumber(animated)}</span>
      {hint && <span className="stat__hint">{hint}</span>}
    </div>
  );
}

export function StatGrid({ children }: { children: ReactNode }) {
  return <div className="stat-grid">{children}</div>;
}
