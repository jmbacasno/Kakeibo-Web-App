import { useEffect } from 'react';
import { I18nProvider } from 'react-aria-components';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './components/ToastProvider';
import { useDocumentAutoHideScrollbar } from './components/ui/common';
import { forceLogout, useAuth } from './features/auth/authQueries';
import { useUserSettingsQuery } from './features/settings/settingsQueries';
import AppLayout from './layouts/AppLayout';
import AccountPage from './pages/AccountPage';
import CreateAccountPage from './pages/CreateAccountPage';
import DashboardPage from './pages/DashboardPage';
import ExpensesPage from './pages/ExpensesPage';
import HelpPage from './pages/HelpPage';
import HistoryPage from './pages/HistoryPage';
import LandingPage from './pages/LandingPage';
import MonthlyPlanPage from './pages/MonthlyPlanPage';
import PrintPage from './pages/PrintPage';
import ReflectionsPage from './pages/ReflectionsPage';
import SettingsPage from './pages/SettingsPage';
import SignInPage from './pages/SignInPage';
import ProtectedRoute from './routes/ProtectedRoute';
import { registerUnauthorizedHandler } from './services/api';
import { usePreferencesStore } from './stores/preferencesStore';

export default function App() {
  useDocumentAutoHideScrollbar();
  const { isAuthenticated } = useAuth();
  const { data: userSettings } = useUserSettingsQuery(isAuthenticated);
  const language = usePreferencesStore((state) => state.language);

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      forceLogout();
    });
  }, []);

  useEffect(() => {
    if (userSettings) {
      usePreferencesStore.getState().syncFromUserSettings(userSettings);
    }
  }, [userSettings]);

  return (
    <I18nProvider locale={language === 'ja' ? 'ja-JP' : 'en-US'}>
      <ToastProvider>
        <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/signin" element={<SignInPage />} />
          <Route path="/login" element={<Navigate to="/signin" replace />} />
          <Route path="/signup" element={<CreateAccountPage />} />
          <Route path="/register" element={<Navigate to="/signup" replace />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/plan" element={<MonthlyPlanPage />} />
              <Route path="/expenses" element={<ExpensesPage />} />
              <Route path="/reflections" element={<ReflectionsPage />} />
              <Route path="/history" element={<HistoryPage />} />
              <Route path="/print" element={<PrintPage />} />
              <Route path="/account" element={<AccountPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/help" element={<HelpPage />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </BrowserRouter>
      </ToastProvider>
    </I18nProvider>
  );
}
