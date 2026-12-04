import {
  Bus,
  FileText,
  LayoutDashboard,
  MapPin,
  Megaphone,
  Radar,
  Route,
  ScrollText,
  UserCog,
  Users,
  type LucideIcon,
} from 'lucide-react';

export type NavItem = {
  to: string;
  label: string;
  icon: LucideIcon;
  section: 'main' | 'account';
};

export const NAV_SECTIONS: { id: NavItem['section']; label: string }[] = [
  { id: 'main', label: 'Menú' },
  { id: 'account', label: 'Cuenta' },
];

export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Resumen', icon: LayoutDashboard, section: 'main' },
  { to: '/flota', label: 'Flota en vivo', icon: Radar, section: 'main' },
  { to: '/buses', label: 'Buses y GPS', icon: Bus, section: 'main' },
  { to: '/rutas', label: 'Rutas', icon: Route, section: 'main' },
  { to: '/paradas', label: 'Paradas', icon: MapPin, section: 'main' },
  { to: '/usuarios', label: 'Usuarios', icon: Users, section: 'main' },
  { to: '/notificaciones', label: 'Notificaciones', icon: Megaphone, section: 'main' },
  { to: '/reportes', label: 'Reportes', icon: FileText, section: 'main' },
  { to: '/auditoria', label: 'Auditoría', icon: ScrollText, section: 'main' },
  { to: '/cuenta', label: 'Mi cuenta', icon: UserCog, section: 'account' },
];
