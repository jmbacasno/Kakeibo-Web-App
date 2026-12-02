import { KeyboardEvent, useRef } from 'react';
import { SlidersHorizontal, UserCircle, X } from 'lucide-react';
import {
  Dialog as AriaDialog,
  Heading as AriaHeading,
  Modal as AriaModal,
  ModalOverlay as AriaModalOverlay,
} from 'react-aria-components';
import { Button, ScrollArea } from '../../../components/ui/common';
import { useTranslation } from '../../../services/i18n';
import {
  type SettingsModalTab,
  useSettingsModalStore,
} from '../../../stores/settingsModalStore';
import { cn } from '../../../utils/cn';
import AccountTabContent from './AccountTabContent';
import PreferencesTabContent from './PreferencesTabContent';

const TABS: Array<{
  id: SettingsModalTab;
  labelKey: string;
  icon: typeof UserCircle;
}> = [
  { id: 'account', labelKey: 'settings.tabAccount', icon: UserCircle },
  { id: 'preferences', labelKey: 'settings.tabPreferences', icon: SlidersHorizontal },
];

export default function SettingsModal() {
  const { t } = useTranslation();
  const isOpen = useSettingsModalStore((state) => state.isOpen);
  const activeTab = useSettingsModalStore((state) => state.activeTab);
  const close = useSettingsModalStore((state) => state.close);
  const setTab = useSettingsModalStore((state) => state.setTab);

  const desktopTabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const mobileTabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const activeTabLabel =
    activeTab === 'account' ? t('settings.tabAccount') : t('settings.tabPreferences');

  const handleTabKeyDown = (
    e: KeyboardEvent<HTMLButtonElement>,
    index: number,
    orientation: 'vertical' | 'horizontal'
  ) => {
    const prevKey = orientation === 'vertical' ? 'ArrowUp' : 'ArrowLeft';
    const nextKey = orientation === 'vertical' ? 'ArrowDown' : 'ArrowRight';
    let nextIndex: number | null = null;

    if (e.key === nextKey) {
      nextIndex = (index + 1) % TABS.length;
    } else if (e.key === prevKey) {
      nextIndex = (index - 1 + TABS.length) % TABS.length;
    } else if (e.key === 'Home') {
      nextIndex = 0;
    } else if (e.key === 'End') {
      nextIndex = TABS.length - 1;
    }

    if (nextIndex !== null) {
      e.preventDefault();
      const targetTab = TABS[nextIndex];
      setTab(targetTab.id);
      const refs = orientation === 'vertical' ? desktopTabRefs : mobileTabRefs;
      refs.current[nextIndex]?.focus();
    }
  };

  return (
    <AriaModalOverlay
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) close();
      }}
      isDismissable
      className="fixed inset-0 z-50 bg-scrim backdrop-blur-[1px] flex items-center justify-center md:p-6 transition-opacity duration-150 data-[entering]:opacity-0 data-[exiting]:opacity-0"
    >
      <AriaModal className="w-full h-dvh md:h-[min(800px,calc(100dvh-3rem))] md:max-w-[920px] bg-surface md:rounded-2xl md:border md:border-line md:shadow-2xl overflow-hidden outline-none">
        <AriaDialog
          aria-label={t('settings.title')}
          className="flex flex-col md:flex-row w-full h-full min-h-0 outline-none"
        >
          {/* Desktop Left Column */}
          <aside className="hidden md:flex md:w-[220px] md:shrink-0 md:flex-col bg-surface-muted border-r border-line p-3 gap-4">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onPress={close}
              aria-label={t('common.closeDialog')}
              className="min-h-11 min-w-11 self-start text-ink-secondary hover:text-ink"
            >
              <X className="w-4 h-4" />
            </Button>

            <div
              role="tablist"
              aria-label={t('settings.title')}
              aria-orientation="vertical"
              className="flex flex-col gap-1"
            >
              {TABS.map((tab, index) => {
                const Icon = tab.icon;
                const isSelected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    ref={(el) => {
                      desktopTabRefs.current[index] = el;
                    }}
                    id={`settings-tab-desktop-${tab.id}`}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    aria-controls={`settings-panel-${tab.id}`}
                    tabIndex={isSelected ? 0 : -1}
                    onClick={() => setTab(tab.id)}
                    onKeyDown={(e) => handleTabKeyDown(e, index, 'vertical')}
                    className={cn(
                      'w-full min-h-11 px-3 py-2.5 rounded-lg flex items-center gap-2.5 text-sm text-left transition-colors cursor-pointer outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text',
                      isSelected
                        ? 'bg-accent-soft text-accent-text font-bold'
                        : 'text-ink-secondary font-medium hover:bg-subtle hover:text-ink'
                    )}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{t(tab.labelKey)}</span>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Mobile Top Bar & Underline Tabs */}
          <div className="md:hidden shrink-0 bg-surface">
            <div className="h-14 px-3 border-b border-line grid grid-cols-[44px_1fr_44px] items-center">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onPress={close}
                aria-label={t('common.closeDialog')}
                className="min-h-11 min-w-11 text-ink-secondary hover:text-ink"
              >
                <X className="w-4 h-4" />
              </Button>

              <AriaHeading
                slot="title"
                className="font-serif text-base font-semibold text-ink text-center truncate px-2"
              >
                {t('settings.title')}
              </AriaHeading>

              <div className="w-11 h-11" aria-hidden="true" />
            </div>

            <div
              role="tablist"
              aria-label={t('settings.title')}
              aria-orientation="horizontal"
              className="grid grid-cols-2 border-b border-line"
            >
              {TABS.map((tab, index) => {
                const isSelected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    ref={(el) => {
                      mobileTabRefs.current[index] = el;
                    }}
                    id={`settings-tab-mobile-${tab.id}`}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    aria-controls={`settings-panel-${tab.id}`}
                    tabIndex={isSelected ? 0 : -1}
                    onClick={() => setTab(tab.id)}
                    onKeyDown={(e) => handleTabKeyDown(e, index, 'horizontal')}
                    className={cn(
                      'min-h-11 px-3 py-2.5 text-sm text-center border-b-2 transition-colors cursor-pointer outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent-text',
                      isSelected
                        ? 'border-accent-text text-ink font-semibold'
                        : 'border-transparent text-ink-muted font-medium hover:text-ink'
                    )}
                  >
                    {t(tab.labelKey)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Content Column */}
          <div className="flex-1 min-w-0 min-h-0 flex flex-col bg-surface">
            <div className="hidden md:flex items-center px-8 pt-7 pb-4 shrink-0">
              <AriaHeading
                slot="title"
                className="font-serif text-xl font-semibold text-ink"
              >
                {activeTabLabel}
              </AriaHeading>
            </div>

            <ScrollArea className="flex-1 min-h-0 px-5 py-5 md:px-8 md:pb-8 md:pt-2">
              <div
                id={`settings-panel-${activeTab}`}
                role="tabpanel"
                aria-labelledby={`settings-tab-desktop-${activeTab}`}
              >
                {activeTab === 'account' ? (
                  <AccountTabContent onCloseModal={close} />
                ) : (
                  <PreferencesTabContent />
                )}
              </div>
            </ScrollArea>
          </div>
        </AriaDialog>
      </AriaModal>
    </AriaModalOverlay>
  );
}
