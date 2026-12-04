import { BusFront } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { NAV_ITEMS, NAV_SECTIONS } from '@/constants/navigation';
import './layout.css';

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar__brand">
        <span className="sidebar__logo">
          <BusFront size={20} strokeWidth={2.4} />
        </span>
        <div>
          <div className="sidebar__name">OnlyBus</div>
          <div className="sidebar__tag">Panel de administración</div>
        </div>
      </div>

      {NAV_SECTIONS.map((section) => (
        <nav key={section.id} className="sidebar__nav">
          <span className="sidebar__section">{section.label}</span>
          {NAV_ITEMS.filter((item) => item.section === section.id).map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/'} className="sidebar__link" title={label}>
              <Icon className="sidebar__icon" size={19} />
              <span className="sidebar__label">{label}</span>
            </NavLink>
          ))}
        </nav>
      ))}

      <div className="sidebar__footer">
        <span className="live-dot" />
        <span className="sidebar__label">Sistema operativo</span>
      </div>
    </aside>
  );
}
