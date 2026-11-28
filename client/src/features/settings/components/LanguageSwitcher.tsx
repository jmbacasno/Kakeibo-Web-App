import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { useTranslation } from '../../../services/i18n';
import { SupportedLanguage } from '../../../types/models';
import { setLanguage, updateSettings } from '../settingsSlice';

const LANGUAGE_OPTIONS: Array<{ id: SupportedLanguage; shortLabel: string; ariaLabel: string }> = [
  { id: 'en', shortLabel: 'EN', ariaLabel: 'English' },
  { id: 'ja', shortLabel: '日本語', ariaLabel: '日本語' },
];

export default function LanguageSwitcher({ className = '' }: { className?: string }) {
  const dispatch = useAppDispatch();
  const { t, currentLanguage } = useTranslation();
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);

  const handleSelectLanguage = (lang: SupportedLanguage) => {
    if (lang === currentLanguage) return;
    dispatch(setLanguage(lang));
    if (isAuthenticated) {
      dispatch(updateSettings({ language: lang }));
    }
  };

  return (
    <div
      role="group"
      aria-label={t('settings.language')}
      className={`grid grid-cols-2 gap-1 p-1 bg-subtle rounded-lg border border-line ${className}`}
    >
      {LANGUAGE_OPTIONS.map(({ id, shortLabel, ariaLabel }) => {
        const active = currentLanguage === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => handleSelectLanguage(id)}
            aria-pressed={active}
            aria-label={ariaLabel}
            className={`inline-flex items-center justify-center px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-accent-text ${
              active
                ? 'bg-surface text-ink shadow-xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            {shortLabel}
          </button>
        );
      })}
    </div>
  );
}
