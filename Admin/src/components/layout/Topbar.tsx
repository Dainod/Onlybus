import { useAuth } from '@/context/AuthContext';
import { firstName, greeting, todayLabel } from '@/utils/greeting';
import UserMenu from './UserMenu';
import './layout.css';

export default function Topbar() {
  const { user } = useAuth();

  return (
    <header className="topbar">
      <div className="topbar__greeting">
        <span className="topbar__hello">
          {greeting()}, {firstName(user?.name)} 👋
        </span>
        <span className="topbar__date">{todayLabel()}</span>
      </div>

      <div className="topbar__right">
        <span className="live-pill">
          <span className="live-dot" />
          En vivo
        </span>
        <UserMenu />
      </div>
    </header>
  );
}
