import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BookOpenCheck,
  CalendarRange,
  HelpCircle,
  History,
  LayoutDashboard,
  LucideIcon,
  Menu,
  Printer,
  Receipt,
  X,
} from 'lucide-react';
import MonthYearPicker from '../components/MonthYearPicker';
import SideNavProfileBlock from '../components/SideNavProfileBlock';
import {
  Button,
  ScrollArea,
  Sheet,
  SheetClose,
  SheetHeader,
  SheetTitle,
} from '../components/ui/common';
import { useAuth, useLogoutMutation } from '../features/auth/authQueries';
import SettingsModal from '../features/settings/components/SettingsModal';
import { useUserSettingsQuery } from '../features/settings/settingsQueries';
import { useTranslation } from '../services/i18n';
import { usePeriodStore } from '../stores/periodStore';
import { useSettingsModalStore } from '../stores/settingsModalStore';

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

export default function AppLayout() {
  const navigate = useNavigate();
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

  const handleLogout = async () => {
    closeSettingsModal();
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

        <SideNavProfileBlock
          compactOnLg
          user={user}
          onOpenSettings={() => openSettingsModal('account')}
          onLogout={() => void handleLogout()}
        />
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

        <SideNavProfileBlock
          user={user}
          onOpenSettings={() => {
            setMobileMenuOpen(false);
            openSettingsModal('account');
          }}
          onLogout={() => {
            setMobileMenuOpen(false);
            void handleLogout();
          }}
        />
      </Sheet>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 print:block">
        <header className="sticky top-0 z-30 h-16 bg-canvas/95 backdrop-blur-sm border-b border-line px-5 sm:px-6 lg:px-8 flex items-center shrink-0 print:hidden">
          <div className="w-full flex items-center justify-between gap-2 sm:gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <Button
                variant="outline"
                size="icon"
                onPress={() => setMobileMenuOpen(true)}
                aria-label={t('nav.openMenu')}
                className="lg:hidden min-h-11 min-w-11 sm:min-h-9 sm:min-w-9"
              >
                <Menu className="w-4 h-4" />
              </Button>
              <MonthYearPicker
                month={selectedMonth}
                year={selectedYear}
                onChange={setSelectedPeriod}
              />
            </div>
          </div>
        </header>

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
