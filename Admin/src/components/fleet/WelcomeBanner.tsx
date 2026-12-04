import { ArrowRight, BusFront, Megaphone, Radar, Route } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import type { Stats } from '@/types';
import { firstName, greeting } from '@/utils/greeting';
import './WelcomeBanner.css';

const QUICK_LINKS = [
  { to: '/flota', label: 'Ver flota en vivo', icon: Radar },
  { to: '/rutas', label: 'Gestionar rutas', icon: Route },
  { to: '/notificaciones', label: 'Publicar aviso', icon: Megaphone },
];

export default function WelcomeBanner({ stats }: { stats: Stats | null }) {
  const { user } = useAuth();

  const summary = !stats
    ? 'Cargando el estado de la flota…'
    : stats.buses.active === 0
      ? 'Todavía no hay buses en servicio.'
      : `${stats.buses.online} de ${stats.buses.active} buses en servicio están transmitiendo ahora mismo.`;

  return (
    <section className="welcome">
      <div className="welcome__body">
        <span className="welcome__eyebrow">Panel de control</span>
        <h1 className="welcome__title">
          {greeting()}, {firstName(user?.name)}
        </h1>
        <p className="welcome__text">{summary}</p>
        <div className="welcome__actions">
          {QUICK_LINKS.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to} className="welcome__action">
              <Icon size={16} />
              {label}
              <ArrowRight size={14} className="welcome__arrow" />
            </Link>
          ))}
        </div>
      </div>
      <BusFront className="welcome__art" size={180} strokeWidth={1.2} aria-hidden />
    </section>
  );
}
