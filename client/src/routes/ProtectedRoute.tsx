import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../features/auth/authQueries';
import { useTranslation } from '../services/i18n';

export default function ProtectedRoute() {
  const { t } = useTranslation();
  const { isAuthenticated, initialized } = useAuth();
  const location = useLocation();

  if (!initialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-canvas">
        <div className="text-sm text-ink-muted font-medium">{t('app.loadingJournal')}</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/signin" state={{ from: location }} replace />;
  }

  return <Outlet />;
}
