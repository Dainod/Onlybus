import { Link } from 'react-router-dom';
import './pages.css';

export default function NotFoundPage() {
  return (
    <div className="not-found">
      <h1>Página no encontrada</h1>
      <Link to="/">Volver al resumen</Link>
    </div>
  );
}
