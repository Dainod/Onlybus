import { CalendarDays, Mail, ShieldCheck } from 'lucide-react';
import { ROLE_LABELS } from '@/constants/roles';
import type { AdminUser } from '@/types';
import { formatDateTime } from '@/utils/format';
import { initials } from '@/utils/greeting';
import './account.css';

export default function ProfileCard({ user }: { user: AdminUser }) {
  return (
    <section className="profile-card">
      <span className="profile-card__avatar">{initials(user.name)}</span>
      <div className="profile-card__info">
        <h2 className="profile-card__name">{user.name}</h2>
        <div className="profile-card__meta">
          <span>
            <Mail size={15} /> {user.email}
          </span>
          <span>
            <ShieldCheck size={15} /> {ROLE_LABELS[user.role_id] ?? user.roles?.name}
          </span>
          {user.created_at && (
            <span>
              <CalendarDays size={15} /> Miembro desde {formatDateTime(user.created_at)}
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
