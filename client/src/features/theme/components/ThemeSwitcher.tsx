import { Monitor, Moon, Sun } from 'lucide-react';
import { useTranslation } from '../../../services/i18n';
import { ThemeMode, usePreferencesStore } from '../../../stores/preferencesStore';
import { useAuth } from '../../auth/authQueries';
import { useUpdateUserSettingsMutation } from '../../settings/settingsQueries';

const THEME_OPTIONS: Array<{ id: ThemeMode; labelKey: string; icon: typeof Sun }> = [
  { id: 'system', labelKey: 'theme.system', icon: Monitor },
  { id: 'light', labelKey: 'theme.light', icon: Sun },
  { id: 'dark', labelKey: 'theme.dark', icon: Moon },
];

export default function ThemeSwitcher({ className = '' }: { className?: string }) {
  const { t } = useTranslation();
  const theme = usePreferencesStore((state) => state.themeMode);
  const setTheme = usePreferencesStore((state) => state.setTheme);
  const { isAuthenticated } = useAuth();
  const updateSettingsMutation = useUpdateUserSettingsMutation();

  const handleSelectTheme = (mode: ThemeMode) => {
    setTheme(mode);
    if (isAuthenticated) {
      updateSettingsMutation.mutate({ theme: mode });
    }
  };

  return (
    <div
      role="group"
      aria-label={t('theme.colorTheme')}
      className={`grid grid-cols-3 gap-1 p-1 bg-subtle rounded-lg border border-line ${className}`}
    >
      {THEME_OPTIONS.map(({ id, labelKey, icon: Icon }) => {
        const active = theme === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => handleSelectTheme(id)}
            aria-pressed={active}
            className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-accent-text ${
              active
                ? 'bg-surface text-ink shadow-xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <Icon className="w-3.5 h-3.5 shrink-0" />
            <span>{t(labelKey)}</span>
          </button>
        );
      })}
    </div>
  );
}
