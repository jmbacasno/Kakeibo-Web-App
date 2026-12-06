import { useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  LogOut,
  Menu as MenuIcon,
  Settings,
  User as UserIcon,
} from 'lucide-react';
import {
  Dialog as AriaDialog,
  Modal as AriaModal,
  ModalOverlay as AriaModalOverlay,
  type Selection,
} from 'react-aria-components';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { useTranslation } from '../services/i18n';
import { cn } from '../utils/cn';
import {
  Button,
  ListBox,
  ListBoxItem,
  MenuContent,
  MenuItem,
  MenuLabel,
  MenuSection,
  MenuSeparator,
  MenuTrigger,
  Popover,
  PopoverTrigger,
} from './ui/common';

export type MonthPlanStatus = 'sealed' | 'planned' | 'none';

export interface MonthPickerOption {
  /** Key formatted as "YYYY-MM", e.g. "2026-12" */
  key: string;
  month: number;
  label: string;
  status?: MonthPlanStatus;
}

export interface AppHeaderProps {
  pageTitle?: string;
  /** Controlled selected month key formatted as "YYYY-MM", e.g. "2026-12" */
  selectedMonthKey?: string;
  /** Display label in the desktop month pill, e.g. "December 2026" */
  monthLabel?: string;
  /** Compact display label in the mobile month pill, e.g. "Dec 2026" */
  shortMonthLabel?: string;
  /** Secondary numeric indicator next to the desktop month label, e.g. "12月" */
  monthNumberLabel?: string;
  /** Year displayed inside the month picker grid header */
  pickerYear?: number;
  /** Twelve month items for pickerYear (Jan to Dec) */
  months?: MonthPickerOption[];
  isCurrentMonth?: boolean;
  isSwitcherDisabled?: boolean;
  userName?: string;
  userEmail?: string;
  onSelectMonth?: (monthKey: string) => void;
  onPrevMonth?: () => void;
  onNextMonth?: () => void;
  onPrevYear?: () => void;
  onNextYear?: () => void;
  onThisMonth?: () => void;
  onOpenMenu?: () => void;
  onAccount?: () => void;
  onSettings?: () => void;
  onHelp?: () => void;
  onLogout?: () => void;
}

const DISPLAY_SERIF_CLASS = 'font-[family-name:Georgia,ui-serif,serif]';

const DEFAULT_MONTHS: MonthPickerOption[] = [
  { key: '2026-01', month: 1, label: 'Jan', status: 'sealed' },
  { key: '2026-02', month: 2, label: 'Feb', status: 'sealed' },
  { key: '2026-03', month: 3, label: 'Mar', status: 'sealed' },
  { key: '2026-04', month: 4, label: 'Apr', status: 'sealed' },
  { key: '2026-05', month: 5, label: 'May', status: 'sealed' },
  { key: '2026-06', month: 6, label: 'Jun', status: 'sealed' },
  { key: '2026-07', month: 7, label: 'Jul', status: 'sealed' },
  { key: '2026-08', month: 8, label: 'Aug', status: 'sealed' },
  { key: '2026-09', month: 9, label: 'Sep', status: 'sealed' },
  { key: '2026-10', month: 10, label: 'Oct', status: 'planned' },
  { key: '2026-11', month: 11, label: 'Nov', status: 'planned' },
  { key: '2026-12', month: 12, label: 'Dec', status: 'planned' },
];

const noop = () => {};

interface MonthPickerPanelProps {
  variant: 'popover' | 'sheet';
  pickerYear: number;
  selectedMonthKey: string;
  months: MonthPickerOption[];
  onPrevYear: () => void;
  onNextYear: () => void;
  onSelectMonth: (monthKey: string) => void;
  onThisMonth: () => void;
}

function MonthPickerPanel({
  variant,
  pickerYear,
  selectedMonthKey,
  months,
  onPrevYear,
  onNextYear,
  onSelectMonth,
  onThisMonth,
}: MonthPickerPanelProps) {
  const { t } = useTranslation();

  const handleSelectionChange = (selection: Selection) => {
    if (selection === 'all') return;
    const picked = Array.from(selection)[0];
    if (typeof picked === 'string') {
      onSelectMonth(picked);
    }
  };

  return (
    <AriaDialog
      aria-label={t('picker.selectMonthAria')}
      className="outline-none text-ink"
    >
      {/* Year row */}
      <div className="flex items-center justify-between mb-3">
        <Button
          variant="ghost"
          onPress={onPrevYear}
          aria-label={t('picker.previousYear')}
          className="size-11 rounded-full p-0 text-ink-secondary hover:text-ink data-[pressed]:bg-subtle-strong"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
        </Button>

        <span
          className={cn(
            DISPLAY_SERIF_CLASS,
            'text-[18px] leading-none font-normal text-ink tabular-nums'
          )}
        >
          {pickerYear}
        </span>

        <Button
          variant="ghost"
          onPress={onNextYear}
          aria-label={t('picker.nextYear')}
          className="size-11 rounded-full p-0 text-ink-secondary hover:text-ink data-[pressed]:bg-subtle-strong"
        >
          <ChevronRight className="size-4" aria-hidden="true" />
        </Button>
      </div>

      {/* 3x4 Month Grid */}
      <ListBox
        layout="grid"
        selectionMode="single"
        aria-label={t('picker.monthGridAria')}
        selectedKeys={selectedMonthKey ? new Set([selectedMonthKey]) : new Set()}
        onSelectionChange={handleSelectionChange}
        items={months}
        className="grid grid-cols-3 gap-2"
      >
        {(item) => (
          <ListBoxItem
            id={item.key}
            textValue={item.label}
            className="h-[52px] rounded-[10px] px-2 flex items-center justify-center gap-1.5 text-sm font-normal text-ink bg-transparent hover:bg-subtle data-[hovered]:bg-subtle data-[pressed]:scale-[0.98] data-[selected]:bg-ink data-[selected]:text-surface data-[selected]:hover:bg-ink data-[selected]:data-[hovered]:bg-ink"
          >
            <span className={cn(DISPLAY_SERIF_CLASS, 'leading-none')}>
              {item.label}
            </span>
            {item.status === 'sealed' && (
              <span
                aria-label={t('picker.sealedLegend')}
                className="font-stamp text-[11px] leading-none px-1 py-0.5 border border-hanko text-hanko rounded-[3px] group-data-[selected]:border-surface/75 group-data-[selected]:text-surface shrink-0"
              >
                済
              </span>
            )}
            {item.status === 'planned' && (
              <span
                aria-label={t('picker.planSetLegend')}
                className="size-[7px] rounded-full bg-accent group-data-[selected]:bg-surface shrink-0"
              />
            )}
          </ListBoxItem>
        )}
      </ListBox>

      {/* Legend & Footer Action */}
      {variant === 'popover' ? (
        <div className="mt-3 pt-3 border-t border-line flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 text-xs text-ink-secondary">
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="font-stamp text-[11px] leading-none px-1 py-0.5 border border-hanko text-hanko rounded-[3px]"
              >
                済
              </span>
              <span>{t('picker.sealedLegend')}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="size-[7px] rounded-full bg-accent"
              />
              <span>{t('picker.planSetLegend')}</span>
            </span>
          </div>

          <Button
            variant="link"
            onPress={onThisMonth}
            className="min-h-11 px-2 text-xs font-semibold text-accent-text hover:underline data-[hovered]:underline data-[pressed]:opacity-80 rounded-lg"
          >
            {t('picker.thisMonth')}
          </Button>
        </div>
      ) : (
        <div className="mt-4 pt-3 border-t border-line space-y-3">
          <div className="flex items-center justify-center gap-5 text-xs text-ink-secondary">
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="font-stamp text-[11px] leading-none px-1 py-0.5 border border-hanko text-hanko rounded-[3px]"
              >
                済
              </span>
              <span>{t('picker.sealedLegend')}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="size-[7px] rounded-full bg-accent"
              />
              <span>{t('picker.planSetLegend')}</span>
            </span>
          </div>

          <Button
            variant="secondary"
            onPress={onThisMonth}
            className="w-full h-12 rounded-xl text-sm font-semibold text-accent-text"
          >
            {t('picker.thisMonth')}
          </Button>
        </div>
      )}
    </AriaDialog>
  );
}

interface ProfileMenuProps {
  variant: 'desktop' | 'mobile';
  userName?: string;
  userEmail?: string;
  onAccount: () => void;
  onSettings: () => void;
  onHelp: () => void;
  onLogout: () => void;
}

function ProfileMenu({
  variant,
  userName,
  userEmail,
  onAccount,
  onSettings,
  onHelp,
  onLogout,
}: ProfileMenuProps) {
  const { t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <MenuTrigger isOpen={menuOpen} onOpenChange={setMenuOpen}>
      {variant === 'desktop' ? (
        <Button
          variant="ghost"
          aria-label={t('picker.openProfileMenu')}
          className="min-h-11 rounded-full border border-line bg-surface pl-1.5 pr-3 py-1 gap-2 text-ink hover:bg-subtle data-[hovered]:bg-subtle data-[pressed]:bg-subtle-strong"
        >
          <span
            aria-hidden="true"
            className="size-[34px] rounded-full bg-subtle text-ink inline-flex items-center justify-center shrink-0"
          >
            <UserIcon className="size-4" />
          </span>
          <ChevronDown
            aria-hidden="true"
            className={cn(
              'size-3.5 text-ink-secondary transition-transform duration-150',
              menuOpen && 'rotate-180 text-ink'
            )}
          />
        </Button>
      ) : (
        <Button
          variant="ghost"
          aria-label={t('picker.openProfileMenu')}
          className="size-11 rounded-full p-0 text-ink hover:bg-transparent data-[hovered]:bg-transparent data-[pressed]:scale-95"
        >
          <span
            aria-hidden="true"
            className="size-10 rounded-full border border-line bg-surface text-ink inline-flex items-center justify-center hover:bg-subtle"
          >
            <UserIcon className="size-4" />
          </span>
        </Button>
      )}

      <MenuContent placement="bottom end" popoverClassName="min-w-56 max-w-72 py-1.5">
        {(userName || userEmail) && (
          <>
            <MenuSection>
              <MenuLabel className="px-3.5 py-2 block">
                {userName && (
                  <span className="block text-sm font-medium text-ink truncate leading-tight">
                    {userName}
                  </span>
                )}
                {userEmail && (
                  <span
                    className={cn(
                      'block text-xs font-normal text-ink-secondary truncate leading-tight',
                      userName && 'mt-0.5'
                    )}
                  >
                    {userEmail}
                  </span>
                )}
              </MenuLabel>
            </MenuSection>
            <MenuSeparator className="my-1" />
          </>
        )}

        <MenuItem
          onAction={onAccount}
          className="min-h-11 px-3.5 py-2 text-sm justify-start gap-2.5 text-ink-secondary"
        >
          <UserIcon className="size-4 shrink-0" aria-hidden="true" />
          <span>{t('nav.account')}</span>
        </MenuItem>

        <MenuItem
          onAction={onSettings}
          className="min-h-11 px-3.5 py-2 text-sm justify-start gap-2.5 text-ink-secondary"
        >
          <Settings className="size-4 shrink-0" aria-hidden="true" />
          <span>{t('nav.settings')}</span>
        </MenuItem>

        <MenuItem
          onAction={onHelp}
          className="min-h-11 px-3.5 py-2 text-sm justify-start gap-2.5 text-ink-secondary"
        >
          <HelpCircle className="size-4 shrink-0" aria-hidden="true" />
          <span>{t('nav.help')}</span>
        </MenuItem>

        <MenuSeparator className="my-1" />

        <MenuItem
          tone="danger"
          onAction={onLogout}
          className="min-h-11 px-3.5 py-2 text-sm justify-start gap-2.5 font-normal"
        >
          <LogOut className="size-4 shrink-0" aria-hidden="true" />
          <span>{t('nav.logOut')}</span>
        </MenuItem>
      </MenuContent>
    </MenuTrigger>
  );
}

export default function AppHeader({
  pageTitle = 'Dashboard',
  selectedMonthKey = '2026-12',
  monthLabel = 'December 2026',
  shortMonthLabel = 'Dec 2026',
  monthNumberLabel = '12月',
  pickerYear = 2026,
  months = DEFAULT_MONTHS,
  isCurrentMonth = true,
  isSwitcherDisabled = false,
  userName,
  userEmail,
  onSelectMonth = noop,
  onPrevMonth = noop,
  onNextMonth = noop,
  onPrevYear = noop,
  onNextYear = noop,
  onThisMonth = noop,
  onOpenMenu = noop,
  onAccount = noop,
  onSettings = noop,
  onHelp = noop,
  onLogout = noop,
}: AppHeaderProps) {
  const { t } = useTranslation();
  const isMobileSheet = useMediaQuery('(max-width: 767px)');
  const [activePicker, setActivePicker] = useState<'desktop' | 'mobile' | null>(null);

  const handleSelectMonth = (monthKey: string) => {
    onSelectMonth(monthKey);
    setActivePicker(null);
  };

  const handleThisMonth = () => {
    onThisMonth();
    setActivePicker(null);
  };

  const isDesktopOpen = !isSwitcherDisabled && activePicker === 'desktop';
  const isMobileOpen = !isSwitcherDisabled && activePicker === 'mobile';

  return (
    <header className="sticky top-0 z-30 bg-surface border-b border-line shrink-0 print:hidden">
      {/* Desktop Header (lg+): 68px sticky, 3-column 1fr auto 1fr */}
      <div className="hidden lg:grid h-[68px] grid-cols-[1fr_auto_1fr] items-center gap-4 px-6 xl:px-8">
        <div className="justify-self-start min-w-0">
          <h1 className="text-[18px] font-bold tracking-tight text-ink truncate">
            {pageTitle}
          </h1>
        </div>

        <div className="justify-self-center flex items-center gap-1.5">
          <Button
            variant="ghost"
            isDisabled={isSwitcherDisabled}
            onPress={onPrevMonth}
            aria-label={t('picker.previousMonth')}
            className="size-11 rounded-full p-0 text-ink-secondary hover:text-ink data-[pressed]:bg-subtle-strong"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
          </Button>

          <PopoverTrigger
            isOpen={isDesktopOpen}
            onOpenChange={(open) => {
              if (!isSwitcherDisabled) {
                setActivePicker(open ? 'desktop' : null);
              }
            }}
          >
            <Button
              variant="ghost"
              isDisabled={isSwitcherDisabled}
              aria-label={t('picker.selectMonthAria')}
              className="h-11 rounded-full border border-line-strong bg-surface px-4 gap-2 text-ink hover:bg-subtle data-[hovered]:bg-subtle data-[pressed]:bg-subtle-strong"
            >
              <span
                className={cn(
                  DISPLAY_SERIF_CLASS,
                  'text-[18px] leading-none font-normal text-ink'
                )}
              >
                {monthLabel}
              </span>
              {monthNumberLabel && (
                <span className="text-[12px] leading-none text-ink-secondary tabular-nums">
                  {monthNumberLabel}
                </span>
              )}
              <ChevronDown
                aria-hidden="true"
                className={cn(
                  'size-4 text-ink-secondary transition-transform duration-150',
                  isDesktopOpen && 'rotate-180 text-ink'
                )}
              />
            </Button>

            <Popover
              placement="bottom"
              offset={8}
              className="w-[300px] rounded-[14px] border border-line bg-surface p-4 shadow-lg origin-top transition duration-150 ease-out data-[entering]:opacity-0 data-[entering]:scale-95 data-[exiting]:opacity-0 data-[exiting]:scale-95"
            >
              <MonthPickerPanel
                variant="popover"
                pickerYear={pickerYear}
                selectedMonthKey={selectedMonthKey}
                months={months}
                onPrevYear={onPrevYear}
                onNextYear={onNextYear}
                onSelectMonth={handleSelectMonth}
                onThisMonth={handleThisMonth}
              />
            </Popover>
          </PopoverTrigger>

          <Button
            variant="ghost"
            isDisabled={isSwitcherDisabled}
            onPress={onNextMonth}
            aria-label={t('picker.nextMonth')}
            className="size-11 rounded-full p-0 text-ink-secondary hover:text-ink data-[pressed]:bg-subtle-strong"
          >
            <ChevronRight className="size-4" aria-hidden="true" />
          </Button>

          {!isCurrentMonth && (
            <Button
              variant="ghost"
              isDisabled={isSwitcherDisabled}
              onPress={onThisMonth}
              className="min-h-11 px-1 py-0 rounded-full hover:bg-transparent data-[hovered]:bg-transparent data-[pressed]:opacity-85"
            >
              <span className="rounded-full bg-accent-soft border border-accent-line px-2.5 py-1 text-xs font-medium text-accent-text">
                {t('picker.thisMonth')}
              </span>
            </Button>
          )}
        </div>

        <div className="justify-self-end flex items-center">
          <ProfileMenu
            variant="desktop"
            userName={userName}
            userEmail={userEmail}
            onAccount={onAccount}
            onSettings={onSettings}
            onHelp={onHelp}
            onLogout={onLogout}
          />
        </div>
      </div>

      {/* Mobile & Tablet Header (< lg): 64px sticky bar */}
      <div className="flex lg:hidden h-16 items-center justify-between gap-1 px-2.5 sm:px-4">
        <Button
          variant="ghost"
          onPress={onOpenMenu}
          aria-label={t('nav.openMenu')}
          className="size-11 rounded-full p-0 text-ink-secondary hover:text-ink data-[pressed]:bg-subtle-strong"
        >
          <MenuIcon className="size-5" aria-hidden="true" />
        </Button>

        <div className="flex items-center gap-0.5 min-w-0">
          <Button
            variant="ghost"
            isDisabled={isSwitcherDisabled}
            onPress={onPrevMonth}
            aria-label={t('picker.previousMonth')}
            className="size-11 rounded-full p-0 text-ink-secondary hover:text-ink data-[pressed]:bg-subtle-strong"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
          </Button>

          <PopoverTrigger
            isOpen={isMobileOpen}
            onOpenChange={(open) => {
              if (!isSwitcherDisabled) {
                setActivePicker(open ? 'mobile' : null);
              }
            }}
          >
            <Button
              variant="ghost"
              isDisabled={isSwitcherDisabled}
              aria-label={t('picker.selectMonthAria')}
              className="h-11 rounded-full border border-line-strong bg-surface px-3 gap-1.5 text-ink hover:bg-subtle data-[hovered]:bg-subtle data-[pressed]:bg-subtle-strong"
            >
              <span
                className={cn(
                  DISPLAY_SERIF_CLASS,
                  'text-[16px] leading-none font-normal text-ink'
                )}
              >
                {shortMonthLabel}
              </span>
              <ChevronDown
                aria-hidden="true"
                className={cn(
                  'size-3.5 text-ink-secondary transition-transform duration-150',
                  isMobileOpen && 'rotate-180 text-ink'
                )}
              />
            </Button>

            {isMobileSheet ? (
              <AriaModalOverlay
                isDismissable
                className="fixed inset-0 z-50 bg-scrim transition-opacity duration-200 data-[entering]:opacity-0 data-[exiting]:opacity-0"
              >
                <AriaModal className="fixed inset-x-0 bottom-0 z-50 rounded-t-[20px] border-t border-line bg-surface px-4 pt-3 pb-6 shadow-xl outline-none transition duration-200 ease-out data-[entering]:translate-y-full data-[exiting]:translate-y-full">
                  <div
                    aria-hidden="true"
                    className="mx-auto mb-3 h-1 w-10 rounded-full bg-line-strong"
                  />
                  <MonthPickerPanel
                    variant="sheet"
                    pickerYear={pickerYear}
                    selectedMonthKey={selectedMonthKey}
                    months={months}
                    onPrevYear={onPrevYear}
                    onNextYear={onNextYear}
                    onSelectMonth={handleSelectMonth}
                    onThisMonth={handleThisMonth}
                  />
                </AriaModal>
              </AriaModalOverlay>
            ) : (
              <Popover
                placement="bottom"
                offset={8}
                className="w-[300px] rounded-[14px] border border-line bg-surface p-4 shadow-lg origin-top transition duration-150 ease-out data-[entering]:opacity-0 data-[entering]:scale-95 data-[exiting]:opacity-0 data-[exiting]:scale-95"
              >
                <MonthPickerPanel
                  variant="popover"
                  pickerYear={pickerYear}
                  selectedMonthKey={selectedMonthKey}
                  months={months}
                  onPrevYear={onPrevYear}
                  onNextYear={onNextYear}
                  onSelectMonth={handleSelectMonth}
                  onThisMonth={handleThisMonth}
                />
              </Popover>
            )}
          </PopoverTrigger>

          <Button
            variant="ghost"
            isDisabled={isSwitcherDisabled}
            onPress={onNextMonth}
            aria-label={t('picker.nextMonth')}
            className="size-11 rounded-full p-0 text-ink-secondary hover:text-ink data-[pressed]:bg-subtle-strong"
          >
            <ChevronRight className="size-4" aria-hidden="true" />
          </Button>
        </div>

        <ProfileMenu
          variant="mobile"
          userName={userName}
          userEmail={userEmail}
          onAccount={onAccount}
          onSettings={onSettings}
          onHelp={onHelp}
          onLogout={onLogout}
        />
      </div>
    </header>
  );
}
