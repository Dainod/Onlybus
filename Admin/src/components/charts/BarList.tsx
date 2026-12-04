import type { CSSProperties } from 'react';
import { formatNumber } from '@/utils/format';
import './charts.css';

export type BarDatum = { key: string | number; label: string; value: number };

type BarListProps = {
  data: BarDatum[];
  unit: string;
  emptyText?: string;
  // Variable del tema para la serie; por defecto el color primario
  color?: string;
};

/** Barras horizontales de una sola serie, ordenadas de mayor a menor, con el valor al final. */
export default function BarList({ data, unit, emptyText = 'Sin datos todavía.', color = 'var(--color-primary)' }: BarListProps) {
  const max = Math.max(...data.map((d) => d.value), 0);

  if (!data.length || max === 0) return <p className="bar-list__empty muted">{emptyText}</p>;

  return (
    <ul className="bar-list" style={{ '--bar-color': color } as CSSProperties}>
      {data.map((d) => (
        <li key={d.key} className="bar-list__row" title={`${d.label}: ${d.value} ${unit}`}>
          <span className="bar-list__label">{d.label}</span>
          <span className="bar-list__track">
            <span className="bar-list__bar" style={{ width: `${(d.value / max) * 100}%` }} />
          </span>
          <span className="bar-list__value">{formatNumber(d.value)}</span>
        </li>
      ))}
    </ul>
  );
}
