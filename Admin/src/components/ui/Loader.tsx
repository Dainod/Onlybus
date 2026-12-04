import './ui.css';

export default function Loader({ text = 'Cargando…' }: { text?: string }) {
  return (
    <div className="loader" role="status">
      <span className="loader__spinner" />
      {text}
    </div>
  );
}
