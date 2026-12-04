import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { NAV_ITEMS } from '@/constants/navigation';
import './ui.css';

type PageHeaderProps = {
  title: string;
  subtitle?: ReactNode;
  actions?: ReactNode;
};

export default function PageHeader({ title, subtitle, actions }: PageHeaderProps) {
  // El ícono sale de la sección activa del menú, así cada página se identifica igual que en la barra lateral
  const { pathname } = useLocation();
  const Icon = NAV_ITEMS.find((item) => item.to !== '/' && pathname.startsWith(item.to))?.icon;

  return (
    <header className="page-header">
      <div className="page-header__main">
        {Icon && (
          <span className="page-header__icon">
            <Icon size={24} strokeWidth={2.2} />
          </span>
        )}
        <div>
          <h1 className="page-header__title">{title}</h1>
          {subtitle && <p className="page-header__subtitle">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="row">{actions}</div>}
    </header>
  );
}
