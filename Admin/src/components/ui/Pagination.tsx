import Button from './Button';
import './ui.css';

type PaginationProps = {
  page: number;
  pageSize: number;
  total: number;
  onChange: (page: number) => void;
};

export default function Pagination({ page, pageSize, total, onChange }: PaginationProps) {
  const pages = Math.max(Math.ceil(total / pageSize), 1);

  return (
    <div className="pagination">
      <span>
        Página {page} de {pages} · {total} registros
      </span>
      <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        Anterior
      </Button>
      <Button variant="secondary" size="sm" disabled={page >= pages} onClick={() => onChange(page + 1)}>
        Siguiente
      </Button>
    </div>
  );
}
