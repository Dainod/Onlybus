import { useEffect, useRef, useState } from 'react';
import { ChevronDown, LogOut, UserCog } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ROLE_LABELS } from '@/constants/roles';
import { useAuth } from '@/context/AuthContext';
import { initials } from '@/utils/greeting';
import './layout.css';

export default function UserMenu() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Cerrar al hacer clic fuera o con Escape
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const go = (path: string) => {
    setOpen(false);
    navigate(path);
  };

  return (
    <div className="user-menu" ref={ref}>
      <button type="button" className="user-menu__trigger" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <span className="avatar">{initials(user?.name)}</span>
        <span className="topbar__identity">
          <span className="topbar__name">{user?.name}</span>
          <span className="topbar__email">{user && ROLE_LABELS[user.role_id]}</span>
        </span>
        <ChevronDown size={16} className={`user-menu__chevron ${open ? 'is-open' : ''}`} />
      </button>

      {open && (
        <div className="user-menu__dropdown" role="menu">
          <div className="user-menu__header">
            <strong>{user?.name}</strong>
            <span className="muted">{user?.email}</span>
          </div>
          <button type="button" role="menuitem" className="user-menu__item" onClick={() => go('/cuenta')}>
            <UserCog size={16} />
            Mi cuenta
          </button>
          <button type="button" role="menuitem" className="user-menu__item user-menu__item--danger" onClick={logout}>
            <LogOut size={16} />
            Cerrar sesión
          </button>
        </div>
      )}
    </div>
  );
}
