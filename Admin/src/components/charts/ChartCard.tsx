import { useState, type ReactNode } from 'react';
import { BarChart3, Table2, type LucideIcon } from 'lucide-react';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import type { ChartTable } from './types';
import './charts.css';

type ChartCardProps = {
  title: string;
  subtitle?: string;
  icon?: LucideIcon;
  // Los mismos datos en tabla: accesibles sin depender del color ni del hover
  table: ChartTable;
  children: ReactNode;
  className?: string;
};

export default function ChartCard({ title, subtitle, icon, table, children, className = '' }: ChartCardProps) {
  const [showTable, setShowTable] = useState(false);

  return (
    <Card
      title={title}
      icon={icon}
      className={`chart-card ${className}`}
      actions={
        <Button variant="ghost" size="sm" onClick={() => setShowTable((v) => !v)} aria-pressed={showTable}>
          {showTable ? <BarChart3 size={14} /> : <Table2 size={14} />}
          {showTable ? 'Ver gráfico' : 'Ver tabla'}
        </Button>
      }
    >
      {subtitle && <p className="chart-card__subtitle">{subtitle}</p>}
      {showTable ? (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                {table.headers.map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row, i) => (
                <tr key={i}>
                  {row.map((cell, j) => (
                    <td key={j}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        children
      )}
    </Card>
  );
}
