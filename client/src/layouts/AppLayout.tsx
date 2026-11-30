import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BookOpenCheck,
  CalendarRange,
  ChevronDown,
  HelpCircle,
  History,
  LayoutDashboard,
  LogOut,
  LucideIcon,
  Menu,
  Printer,
  Receipt,
  Settings,
  User,
  UserCircle,
  X,
} from 'lucide-react';
import MonthYearPicker from '../components/MonthYearPicker';
import { useAuth, useLogoutMutation } from '../features/auth/authQueries';
import { useUserSettingsQuery } from '../features/settings/settingsQueries';
import { useTranslation } from '../services/i18n';
import { usePeriodStore } from '../stores/periodStore';

interface NavItem {
  to: string;
  labelKey: string;
  icon: LucideIcon;
  end?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/dashboard', labelKey: 'nav.dashboard', icon: LayoutDashboard, end: true },
  { to: '/plan', labelKey: 'nav.monthlyPlan', icon: CalendarRange },
  { to: '/expenses', labelKey: 'nav.expenses', icon: Receipt },
  { to: '/reflections', labelKey: 'nav.reflections', icon: BookOpenCheck },
  { to: '/history', labelKey: 'nav.history', icon: History },
  { to: '/print', labelKey: 'nav.print', icon: Printer },
  { to: '/account', labelKey: 'nav.account', icon: UserCircle },
  { to: '/settings', labelKey: 'nav.settings', icon: Settings },
  { to: '/help', labelKey: 'nav.help', icon: HelpCircle },
];

export default function AppLayout() {
  const navigate = useNavigate();
  const { t, currentLanguage } = useTranslation();

  const { user, isAuthenticated } = useAuth();
  const logoutMutation = useLogoutMutation();
  const selectedMonth = usePeriodStore((state) => state.selectedMonth);
  const selectedYear = usePeriodStore((state) => state.selectedYear);
  const setSelectedPeriod = usePeriodStore((state) => state.setSelectedPeriod);
  const { data: userSettings } = useUserSettingsQuery(isAuthenticated);
  const formattingKey = `${userSettings?.currency ?? 'USD'}-${currentLanguage}-${userSettings?.dateFormat ?? 'MMM D, YYYY'}`;

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setProfileMenuOpen(false);
    await logoutMutation.mutateAsync();
    navigate('/signin');
  };

  return (
    <div className="min-h-screen bg-canvas text-ink flex print:block print:min-h-0 print:bg-white">
      {/* Compact Icon Rail (lg) & Expanded Sidebar (xl+) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-16 xl:w-60 lg:shrink-0 bg-surface border-r border-line sticky top-0 h-screen print:hidden">
        <div className="h-16 px-2 xl:px-6 border-b border-line flex items-center justify-center xl:justify-start shrink-0">
          <NavLink
            to="/dashboard"
            aria-label={t('app.name')}
            title={t('app.name')}
            className="flex items-baseline"
          >
            <span
              aria-hidden="true"
              className="font-serif text-xl font-semibold tracking-tight text-ink xl:hidden"
            >
              {t('app.name').charAt(0)}
            </span>
            <span className="hidden xl:inline font-serif text-xl font-semibold tracking-tight text-ink">
              {t('app.name')}
            </span>
            <span className="hidden xl:inline ml-2 text-xs text-ink-muted font-normal">
              {t('app.subtitle')}
            </span>
          </NavLink>
        </div>

        <nav
          aria-label={t('nav.mainNavigation')}
          className="flex-1 px-2 xl:px-3 py-5 space-y-1 overflow-y-auto"
        >
          {NAV_ITEMS.map(({ to, labelKey, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              title={t(labelKey)}
              aria-label={t(labelKey)}
              className={({ isActive }) =>
                `flex items-center justify-center xl:justify-start xl:gap-3 px-2 xl:px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-accent-soft text-accent-text'
                    : 'text-ink-secondary hover:bg-subtle hover:text-ink'
                }`
              }
            >
              <Icon className="w-5 h-5 xl:w-4 xl:h-4 shrink-0" />
              <span className="hidden xl:inline">{t(labelKey)}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Mobile & Tablet Drawer (< lg) */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden bg-scrim"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="w-64 h-full bg-surface border-r border-line flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-16 flex items-center justify-between px-5 border-b border-line shrink-0">
              <div className="flex items-baseline">
                <span className="font-serif text-lg font-semibold text-ink">{t('app.name')}</span>
                <span className="ml-2 text-xs text-ink-muted">{t('app.subtitle')}</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label={t('nav.closeMenu')}
                className="p-1.5 rounded-lg text-ink-muted hover:bg-subtle"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav aria-label={t('nav.mobileNavigation')} className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map(({ to, labelKey, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-accent-soft text-accent-text'
                        : 'text-ink-secondary hover:bg-subtle hover:text-ink'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{t(labelKey)}</span>
                </NavLink>
              ))}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 print:block">
        <header className="sticky top-0 z-30 h-16 bg-canvas/95 backdrop-blur-sm border-b border-line px-4 sm:px-6 lg:px-8 flex items-center shrink-0 print:hidden">
          <div className="w-full flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label={t('nav.openMenu')}
                className="lg:hidden p-2 rounded-lg bg-surface border border-line-strong text-ink-secondary hover:bg-subtle shrink-0"
              >
                <Menu className="w-4 h-4" />
              </button>
              <MonthYearPicker
                month={selectedMonth}
                year={selectedYear}
                onChange={setSelectedPeriod}
              />
            </div>

            <div className="relative shrink-0" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileMenuOpen((v) => !v)}
                aria-expanded={profileMenuOpen}
                aria-haspopup="menu"
                className="inline-flex items-center gap-2.5 px-2.5 py-1.5 bg-surface border border-line-strong rounded-lg text-sm font-medium text-ink hover:bg-subtle transition-colors whitespace-nowrap"
              >
                <span
                  className="w-7 h-7 rounded-full bg-accent-soft text-accent-text border border-accent-line inline-flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <User className="w-3.5 h-3.5" />
                </span>
                <span className="hidden sm:inline max-w-[140px] truncate">
                  {user ? `${user.firstName} ${user.lastName}`.trim() : t('nav.account')}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-ink-muted shrink-0" />
              </button>

              {profileMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-56 rounded-xl bg-surface border border-line shadow-lg py-2 z-40"
                >
                  <div className="px-4 py-2 border-b border-line">
                    <p className="text-sm font-semibold text-ink truncate">
                      {user ? `${user.firstName} ${user.lastName}`.trim() : t('nav.account')}
                    </p>
                    <p className="text-xs text-ink-muted truncate">{user?.email}</p>
                  </div>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      navigate('/account');
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-left text-sm text-ink-secondary hover:bg-subtle hover:text-ink transition-colors"
                  >
                    <UserCircle className="w-4 h-4" />
                    <span>{t('nav.account')}</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      navigate('/settings');
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-left text-sm text-ink-secondary hover:bg-subtle hover:text-ink transition-colors"
                  >
                    <Settings className="w-4 h-4" />
                    <span>{t('nav.preferences')}</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-left text-sm text-danger hover:bg-danger-bg transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>{t('nav.signOut')}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 print:p-0">
          <div key={formattingKey} className="w-full">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
