import { BrowserRouter, Route, Routes } from 'react-router-dom';
import AdminRoute from '@/components/auth/AdminRoute';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { AuthProvider } from '@/context/AuthContext';
import AccountPage from '@/pages/AccountPage';
import AuditPage from '@/pages/AuditPage';
import BusesPage from '@/pages/BusesPage';
import FleetPage from '@/pages/FleetPage';
import LoginPage from '@/pages/LoginPage';
import NotFoundPage from '@/pages/NotFoundPage';
import NotificationsPage from '@/pages/NotificationsPage';
import OverviewPage from '@/pages/OverviewPage';
import ReportsPage from '@/pages/ReportsPage';
import RoutesPage from '@/pages/RoutesPage';
import StopsPage from '@/pages/StopsPage';
import UsersPage from '@/pages/UsersPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          {/* Todo lo que está aquí dentro exige sesión de administrador */}
          <Route element={<AdminRoute />}>
            <Route element={<DashboardLayout />}>
              <Route index element={<OverviewPage />} />
              <Route path="flota" element={<FleetPage />} />
              <Route path="buses" element={<BusesPage />} />
              <Route path="rutas" element={<RoutesPage />} />
              <Route path="paradas" element={<StopsPage />} />
              <Route path="usuarios" element={<UsersPage />} />
              <Route path="notificaciones" element={<NotificationsPage />} />
              <Route path="reportes" element={<ReportsPage />} />
              <Route path="auditoria" element={<AuditPage />} />
              <Route path="cuenta" element={<AccountPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
