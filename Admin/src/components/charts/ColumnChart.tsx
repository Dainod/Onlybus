import { useState } from 'react';
import { useElementWidth } from '@/hooks/useElementWidth';
import { formatNumber } from '@/utils/format';
import './charts.css';

export type ColumnDatum = {
  key: string;
  // Etiqueta corta del eje X (puede ir vacía para no saturar)
  tick: string;
  // Texto completo para el tooltip
  label: string;
  value: number;
};

type ColumnChartProps = {
  data: ColumnDatum[];
  unit: string;
  height?: number;
};

const PAD = { top: 22, right: 8, bottom: 26, left: 40 };
const MAX_COLUMN = 24;

// Máximo "redondo" del eje Y para que las líneas guía caigan en números limpios
const niceMax = (value: number) => {
  if (value <= 4) return 4;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  const step = [1, 2, 2.5, 5, 10].find((s) => s * magnitude >= value / 4)! * magnitude;
  return Math.ceil(value / step) * step;
};

/** Columnas de una sola serie (p. ej. puntos GPS por hora), con tooltip por columna. */
export default function ColumnChart({ data, unit, height = 220 }: ColumnChartProps) {
  const { ref, width } = useElementWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);

  const max = niceMax(Math.max(...data.map((d) => d.value), 0));
  const plotW = Math.max(width - PAD.left - PAD.right, 1);
  const plotH = height - PAD.top - PAD.bottom;
  const band = plotW / data.length;
  const colW = Math.min(MAX_COLUMN, band * 0.62);
  const y = (v: number) => PAD.top + plotH - (v / max) * plotH;
  const ticks = [0, max / 2, max];
  const peakIndex = data.reduce((best, d, i) => (d.value > data[best].value ? i : best), 0);
  const hasData = data.some((d) => d.value > 0);

  // Columna con la punta redondeada (4 px) y la base recta sobre el eje
  const columnPath = (x: number, top: number, w: number) => {
    const h = PAD.top + plotH - top;
    const r = Math.min(4, w / 2, h);
    const bottom = PAD.top + plotH;
    return `M${x} ${bottom} V${top + r} Q${x} ${top} ${x + r} ${top} H${x + w - r} Q${x + w} ${top} ${x + w} ${top + r} V${bottom}Z`;
  };

  const hovered = hover !== null ? data[hover] : null;
  const tooltipX = hover !== null ? PAD.left + band * hover + band / 2 : 0;

  return (
    <div className="columns" ref={ref}>
      <svg width={width} height={height} role="img" aria-label={`Gráfico de columnas: ${unit} por hora`}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.left} x2={width - PAD.right} y1={y(t)} y2={y(t)} className="columns__grid" />
            <text x={PAD.left - 8} y={y(t)} className="columns__axis" textAnchor="end" dominantBaseline="middle">
              {formatNumber(t)}
            </text>
          </g>
        ))}

        {data.map((d, i) => {
          const x = PAD.left + band * i + (band - colW) / 2;
          return (
            <g
              key={d.key}
              className={`columns__item ${hover !== null && hover !== i ? 'is-dimmed' : ''}`}
              tabIndex={0}
              aria-label={`${d.label}: ${d.value} ${unit}`}
              onPointerEnter={() => setHover(i)}
              onPointerLeave={() => setHover(null)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
            >
              {/* Zona de hover más grande que la columna */}
              <rect x={PAD.left + band * i} y={PAD.top} width={band} height={plotH} className="columns__hit" />
              {d.value > 0 && <path d={columnPath(x, y(d.value), colW)} className="columns__bar" />}
              {d.tick && (
                <text x={x + colW / 2} y={height - 8} className="columns__axis" textAnchor="middle">
                  {d.tick}
                </text>
              )}
            </g>
          );
        })}

        {/* Etiqueta directa solo en el pico */}
        {hasData && hover === null && (
          <text
            x={PAD.left + band * peakIndex + band / 2}
            y={y(data[peakIndex].value) - 6}
            className="columns__peak"
            textAnchor="middle"
          >
            {formatNumber(data[peakIndex].value)}
          </text>
        )}
      </svg>

      {!hasData && <div className="columns__empty">Sin puntos GPS en las últimas 24 horas</div>}

      {hovered && (
        <div className="chart-tooltip" style={{ left: tooltipX, top: y(hovered.value) - 8 }}>
          <strong>
            {formatNumber(hovered.value)} {unit}
          </strong>
          <span>{hovered.label}</span>
        </div>
      )}
    </div>
  );
}
