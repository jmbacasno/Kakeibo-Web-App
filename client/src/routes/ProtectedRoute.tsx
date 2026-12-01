import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Skeleton } from '../components/ui/common';
import { useAuth } from '../features/auth/authQueries';
import { useTranslation } from '../services/i18n';

export default function ProtectedRoute() {
  const { t } = useTranslation();
  const { isAuthenticated, initialized } = useAuth();
  const location = useLocation();

  if (!initialized) {
    return (
      <div
        role="status"
        aria-label={t('app.loadingJournal')}
        className="min-h-screen flex items-center justify-center bg-canvas px-4"
      >
        <div className="w-full max-w-sm bg-surface border border-line rounded-xl p-6 space-y-4">
          <Skeleton className="h-5 w-2/5 bg-subtle-strong" />
          <Skeleton className="h-4 w-3/4" />
          <div className="space-y-2.5 pt-2">
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
          </div>
          <span className="sr-only">{t('app.loadingJournal')}</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/signin" state={{ from: location }} replace />;
  }

  return <Outlet />;
}
