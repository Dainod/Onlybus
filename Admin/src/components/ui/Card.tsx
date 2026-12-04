import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import './ui.css';

type CardProps = {
  title?: ReactNode;
  icon?: LucideIcon;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
};

export default function Card({ title, icon: Icon, actions, children, className = '' }: CardProps) {
  return (
    <section className={`card ${className}`}>
      {(title || actions) && (
        <header className="card__header">
          {title && (
            <h2 className="card__title">
              {Icon && (
                <span className="card__title-icon">
                  <Icon size={16} strokeWidth={2.2} />
                </span>
              )}
              {title}
            </h2>
          )}
          {actions && <div className="row">{actions}</div>}
        </header>
      )}
      {children}
    </section>
  );
}
