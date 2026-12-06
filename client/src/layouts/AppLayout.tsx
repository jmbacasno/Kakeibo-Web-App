import { useMemo, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BookOpenCheck,
  CalendarRange,
  HelpCircle,
  History,
  LayoutDashboard,
  LucideIcon,
  Printer,
  Receipt,
  X,
} from 'lucide-react';
import AppHeader, { type MonthPickerOption } from '../components/AppHeader';
import {
  ScrollArea,
  Sheet,
  SheetClose,
  SheetHeader,
  SheetTitle,
} from '../components/ui/common';
import { useAuth, useLogoutMutation } from '../features/auth/authQueries';
import { usePlansQuery } from '../features/plans/planQueries';
import { useReflectionsQuery } from '../features/reflections/reflectionQueries';
import SettingsModal from '../features/settings/components/SettingsModal';
import { useUserSettingsQuery } from '../features/settings/settingsQueries';
import { useTranslation } from '../services/i18n';
import { usePeriodStore } from '../stores/periodStore';
import { useSettingsModalStore } from '../stores/settingsModalStore';
import { formatMonthYear, getShortMonthName } from '../utils/formatters';

interface NavItem {
  to: string;
  labelKey: string;
  icon: LucideIcon;
  end?: boolean;
}

const MAIN_NAV_ITEMS: NavItem[] = [
  { to: '/dashboard', labelKey: 'nav.dashboard', icon: LayoutDashboard, end: true },
  { to: '/plan', labelKey: 'nav.monthlyPlan', icon: CalendarRange },
  { to: '/expenses', labelKey: 'nav.expenses', icon: Receipt },
  { to: '/reflections', labelKey: 'nav.reflections', icon: BookOpenCheck },
  { to: '/history', labelKey: 'nav.history', icon: History },
  { to: '/print', labelKey: 'nav.print', icon: Printer },
  { to: '/help', labelKey: 'nav.help', icon: HelpCircle },
];

const PAGE_TITLE_BY_ROUTE: Array<{ prefix: string; labelKey: string }> = [
  { prefix: '/dashboard', labelKey: 'nav.dashboard' },
  { prefix: '/plan', labelKey: 'nav.monthlyPlan' },
  { prefix: '/expenses', labelKey: 'nav.expenses' },
  { prefix: '/reflections', labelKey: 'nav.reflections' },
  { prefix: '/history', labelKey: 'nav.history' },
  { prefix: '/print', labelKey: 'nav.print' },
  { prefix: '/account', labelKey: 'nav.account' },
  { prefix: '/settings', labelKey: 'nav.settings' },
  { prefix: '/help', labelKey: 'nav.help' },
];

function formatMonthKey(year: number, month: number): string {
  return `${year}-${String(month).padStart(2, '0')}`;
}

export default function AppLayout() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { t, currentLanguage } = useTranslation();

  const { user, isAuthenticated } = useAuth();
  const logoutMutation = useLogoutMutation();
  const selectedMonth = usePeriodStore((state) => state.selectedMonth);
  const selectedYear = usePeriodStore((state) => state.selectedYear);
  const setSelectedPeriod = usePeriodStore((state) => state.setSelectedPeriod);
  const openSettingsModal = useSettingsModalStore((state) => state.open);
  const closeSettingsModal = useSettingsModalStore((state) => state.close);
  const { data: userSettings } = useUserSettingsQuery(isAuthenticated);
  const formattingKey = `${userSettings?.currency ?? 'USD'}-${currentLanguage}-${userSettings?.dateFormat ?? 'YYYY-MM-DD'}`;

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [pickerYearState, setPickerYearState] = useState<{ baseYear: number; year: number }>({
    baseYear: selectedYear,
    year: selectedYear,
  });
  const pickerYear =
    pickerYearState.baseYear === selectedYear ? pickerYearState.year : selectedYear;

  const { data: plans = [] } = usePlansQuery(isAuthenticated);
  const { data: reflections = [] } = useReflectionsQuery({}, isAuthenticated);

  const matchedTitle = PAGE_TITLE_BY_ROUTE.find((entry) =>
    pathname.startsWith(entry.prefix)
  );
  const pageTitle = t(matchedTitle?.labelKey ?? 'nav.dashboard');

  const isSwitcherDisabled =
    pathname.startsWith('/help') ||
    pathname.startsWith('/account') ||
    pathname.startsWith('/settings');

  const selectedMonthKey = formatMonthKey(selectedYear, selectedMonth);
  const monthLabel = formatMonthYear(selectedMonth, selectedYear, currentLanguage);
  const shortMonthLabel =
    currentLanguage === 'ja'
      ? `${selectedYear}年${selectedMonth}月`
      : `${getShortMonthName(selectedMonth, currentLanguage)} ${selectedYear}`;

  const completedPlanIds = useMemo(
    () =>
      new Set(
        reflections.filter((r) => r.status === 'COMPLETED').map((r) => r.monthlyPlanId)
      ),
    [reflections]
  );

  const planIdByMonthKey = useMemo(() => {
    const map = new Map<string, string>();
    for (const plan of plans) {
      map.set(formatMonthKey(plan.year, plan.month), plan.id);
    }
    return map;
  }, [plans]);

  const pickerMonths = useMemo<MonthPickerOption[]>(
    () =>
      Array.from({ length: 12 }, (_, idx) => {
        const monthNum = idx + 1;
        const key = formatMonthKey(pickerYear, monthNum);
        const planId = planIdByMonthKey.get(key);
        const status: MonthPickerOption['status'] = !planId
          ? 'none'
          : completedPlanIds.has(planId)
          ? 'sealed'
          : 'planned';

        return {
          key,
          month: monthNum,
          label:
            currentLanguage === 'ja'
              ? `${monthNum}月`
              : getShortMonthName(monthNum, currentLanguage),
          status,
        };
      }),
    [pickerYear, currentLanguage, planIdByMonthKey, completedPlanIds]
  );

  const userName = user
    ? `${user.firstName} ${user.lastName}`.trim() || undefined
    : undefined;

  const handlePrevMonth = () => {
    if (selectedMonth === 1) {
      setSelectedPeriod({ month: 12, year: selectedYear - 1 });
    } else {
      setSelectedPeriod({ month: selectedMonth - 1, year: selectedYear });
    }
  };

  const handleNextMonth = () => {
    if (selectedMonth === 12) {
      setSelectedPeriod({ month: 1, year: selectedYear + 1 });
    } else {
      setSelectedPeriod({ month: selectedMonth + 1, year: selectedYear });
    }
  };

  const handleSelectMonthKey = (monthKey: string) => {
    const [yearStr, monthStr] = monthKey.split('-');
    const year = Number(yearStr);
    const month = Number(monthStr);
    if (Number.isInteger(year) && Number.isInteger(month) && month >= 1 && month <= 12) {
      setSelectedPeriod({ month, year });
    }
  };

  const handleThisMonth = () => {
    const today = new Date();
    setSelectedPeriod({ month: today.getMonth() + 1, year: today.getFullYear() });
  };

  const handleLogout = async () => {
    closeSettingsModal();
    await logoutMutation.mutateAsync();
    navigate('/signin');
  };

  return (
    <div className="min-h-screen bg-canvas text-ink flex print:block print:min-h-0 print:bg-white">
      {/* Compact Icon Rail (lg) & Expanded Sidebar (xl+) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-16 xl:w-60 lg:shrink-0 bg-surface border-r border-line sticky top-0 h-screen print:hidden">
        <div className="h-[68px] px-2 xl:px-6 border-b border-line flex items-center justify-center xl:justify-start shrink-0">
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

        <ScrollArea className="flex-1 min-h-0 px-2 xl:px-3 py-5">
          <nav
            aria-label={t('nav.mainNavigation')}
            className="space-y-1"
          >
            {MAIN_NAV_ITEMS.map(({ to, labelKey, icon: Icon, end }) => (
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
        </ScrollArea>
      </aside>

      {/* Mobile & Tablet Drawer (< lg) */}
      <Sheet
        isOpen={mobileMenuOpen}
        onOpenChange={setMobileMenuOpen}
        side="left"
        showCloseButton={false}
        overlayClassName="lg:hidden"
        className="w-64 max-w-[85vw] p-0 gap-0 lg:hidden"
      >
        <SheetHeader className="h-16 flex-row items-center justify-between px-5 py-0 border-b border-line shrink-0">
          <SheetTitle className="flex items-baseline">
            <span className="font-serif text-lg font-semibold text-ink">{t('app.name')}</span>
            <span className="ml-2 text-xs text-ink-muted font-normal">{t('app.subtitle')}</span>
          </SheetTitle>
          <SheetClose
            variant="ghost"
            size="iconSm"
            aria-label={t('nav.closeMenu')}
            className="text-ink-muted hover:text-ink min-h-11 min-w-11 sm:min-h-7 sm:min-w-7"
          >
            <X className="w-4 h-4" />
          </SheetClose>
        </SheetHeader>
        <ScrollArea className="flex-1 min-h-0 px-3 py-4">
          <nav aria-label={t('nav.mobileNavigation')} className="space-y-1">
            {MAIN_NAV_ITEMS.map(({ to, labelKey, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 min-h-11 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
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
        </ScrollArea>
      </Sheet>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 print:block">
        <AppHeader
          pageTitle={pageTitle}
          selectedMonthKey={selectedMonthKey}
          monthLabel={monthLabel}
          shortMonthLabel={shortMonthLabel}
          pickerYear={pickerYear}
          months={pickerMonths}
          isSwitcherDisabled={isSwitcherDisabled}
          userName={userName}
          userEmail={user?.email}
          onSelectMonth={handleSelectMonthKey}
          onPrevMonth={handlePrevMonth}
          onNextMonth={handleNextMonth}
          onPrevYear={() =>
            setPickerYearState({ baseYear: selectedYear, year: pickerYear - 1 })
          }
          onNextYear={() =>
            setPickerYearState({ baseYear: selectedYear, year: pickerYear + 1 })
          }
          onThisMonth={handleThisMonth}
          onOpenMenu={() => setMobileMenuOpen(true)}
          onAccount={() => openSettingsModal('account')}
          onSettings={() => openSettingsModal('preferences')}
          onHelp={() => navigate('/help')}
          onLogout={() => void handleLogout()}
        />

        <main className="flex-1 min-w-0 px-5 sm:px-6 lg:px-8 py-5 sm:py-6 print:p-0">
          <div key={formattingKey} className="w-full min-w-0">
            <Outlet />
          </div>
        </main>
      </div>

      <SettingsModal />
    </div>
  );
}
