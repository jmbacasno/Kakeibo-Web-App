import { useEffect, useRef } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from './app/hooks';
import { ToastProvider } from './components/ToastProvider';
import { fetchCurrentUser, forceLogout } from './features/auth/authSlice';
import { fetchSettings } from './features/settings/settingsSlice';
import AppLayout from './layouts/AppLayout';
import AccountPage from './pages/AccountPage';
import AllExpensesPage from './pages/AllExpensesPage';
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

export default function App() {
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const {
    data: settingsData,
    loading: settingsLoading,
    saving: settingsSaving,
  } = useAppSelector((state) => state.settings);

  const sessionCheckedRef = useRef(false);

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      dispatch(forceLogout());
    });
  }, [dispatch]);

  useEffect(() => {
    if (sessionCheckedRef.current) return;
    sessionCheckedRef.current = true;
    dispatch(fetchCurrentUser());
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated && !settingsData && !settingsLoading && !settingsSaving) {
      dispatch(fetchSettings());
    }
  }, [dispatch, isAuthenticated, settingsData, settingsLoading, settingsSaving]);

  return (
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
              <Route path="/expenses/all" element={<AllExpensesPage />} />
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
  );
}
