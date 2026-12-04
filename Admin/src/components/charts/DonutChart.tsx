import { useState, type CSSProperties } from 'react';
import { formatNumber } from '@/utils/format';
import type { ChartSegment } from './types';
import './charts.css';

type DonutChartProps = {
  segments: ChartSegment[];
  // Qué se está contando, para el centro: "buses", "usuarios"...
  unit: string;
  size?: number;
  thickness?: number;
};

const GAP_PX = 2;

const polar = (cx: number, cy: number, r: number, angle: number) => [
  cx + r * Math.cos(angle - Math.PI / 2),
  cy + r * Math.sin(angle - Math.PI / 2),
];

// Porción de anillo entre dos ángulos (radianes, 0 = arriba, sentido horario)
const arcPath = (cx: number, cy: number, rOuter: number, rInner: number, start: number, end: number) => {
  const large = end - start > Math.PI ? 1 : 0;
  const [x1, y1] = polar(cx, cy, rOuter, start);
  const [x2, y2] = polar(cx, cy, rOuter, end);
  const [x3, y3] = polar(cx, cy, rInner, end);
  const [x4, y4] = polar(cx, cy, rInner, start);
  return `M${x1} ${y1} A${rOuter} ${rOuter} 0 ${large} 1 ${x2} ${y2} L${x3} ${y3} A${rInner} ${rInner} 0 ${large} 0 ${x4} ${y4}Z`;
};

const percent = (value: number, total: number) => (total ? Math.round((value / total) * 100) : 0);

/** Torta (donut) parte-de-un-todo: 3 a 6 segmentos, leyenda con valores y centro interactivo. */
export default function DonutChart({ segments, unit, size = 184, thickness = 26 }: DonutChartProps) {
  const [active, setActive] = useState<string | null>(null);
  const total = segments.reduce((sum, s) => sum + s.value, 0);
  const visible = segments.filter((s) => s.value > 0);

  const c = size / 2;
  const rOuter = c - 2;
  const rInner = rOuter - thickness;
  // Separación de 2 px en el color de la superficie entre porciones vecinas
  const gap = visible.length > 1 ? GAP_PX / rOuter : 0;

  let cursor = 0;
  const arcs = visible.map((s) => {
    const sweep = (s.value / total) * Math.PI * 2;
    const start = cursor + gap / 2;
    const end = cursor + sweep - gap / 2;
    cursor += sweep;
    return { ...s, start, end };
  });

  const current = segments.find((s) => s.key === active);
  const summary = segments.map((s) => `${s.label}: ${s.value}`).join(', ');

  return (
    <div className="donut">
      <div className="donut__figure" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`${total} ${unit}. ${summary}`}>
          {total === 0 ? (
            <circle cx={c} cy={c} r={rOuter - thickness / 2} className="donut__empty" strokeWidth={thickness} />
          ) : arcs.length === 1 ? (
            // Un solo segmento: anillo completo
            <circle
              cx={c}
              cy={c}
              r={rOuter - thickness / 2}
              fill="none"
              stroke={arcs[0].color}
              strokeWidth={thickness}
              className="donut__segment"
              tabIndex={0}
              onPointerEnter={() => setActive(arcs[0].key)}
              onPointerLeave={() => setActive(null)}
              onFocus={() => setActive(arcs[0].key)}
              onBlur={() => setActive(null)}
            />
          ) : (
            arcs.map((a) => (
              <path
                key={a.key}
                d={arcPath(c, c, rOuter, rInner, a.start, a.end)}
                fill={a.color}
                className={`donut__segment ${active && active !== a.key ? 'is-dimmed' : ''}`}
                tabIndex={0}
                aria-label={`${a.label}: ${a.value} (${percent(a.value, total)}%)`}
                onPointerEnter={() => setActive(a.key)}
                onPointerLeave={() => setActive(null)}
                onFocus={() => setActive(a.key)}
                onBlur={() => setActive(null)}
              />
            ))
          )}
        </svg>

        <div className="donut__center" aria-hidden>
          {current ? (
            <>
              <span className="donut__value">{formatNumber(current.value)}</span>
              <span className="donut__caption">
                {current.label} · {percent(current.value, total)}%
              </span>
            </>
          ) : (
            <>
              <span className="donut__value">{formatNumber(total)}</span>
              <span className="donut__caption">{total === 0 ? 'Sin datos' : `${unit} en total`}</span>
            </>
          )}
        </div>
      </div>

      <ul className="donut__legend">
        {segments.map((s) => {
          const Icon = s.icon;
          return (
            <li
              key={s.key}
              className={`donut__legend-item ${active === s.key ? 'is-active' : ''} ${active && active !== s.key ? 'is-dimmed' : ''}`}
              style={{ '--seg-color': s.color } as CSSProperties}
              onPointerEnter={() => s.value > 0 && setActive(s.key)}
              onPointerLeave={() => setActive(null)}
            >
              <span className="donut__swatch">{Icon && <Icon size={12} strokeWidth={2.6} />}</span>
              <span className="donut__label">{s.label}</span>
              <span className="donut__count">{formatNumber(s.value)}</span>
              <span className="donut__pct">{percent(s.value, total)}%</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
