import i18n from 'i18next';
import { create } from 'zustand';
import { SupportedLanguage, UserSettings } from '../types/models';
import { resetFormattingPreferences, setFormattingPreferences } from '../utils/formatters';

export type ThemeMode = 'system' | 'light' | 'dark';

const THEME_STORAGE_KEY = 'kakeibo_theme';
const LANGUAGE_STORAGE_KEY = 'language';

function getInitialTheme(): ThemeMode {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'system' || stored === 'light' || stored === 'dark') {
      return stored;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'system';
}

function getInitialLanguage(): SupportedLanguage {
  try {
    if (typeof localStorage !== 'undefined') {
      const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY);
      if (stored === 'ja' || stored === 'fil' || stored === 'ceb') {
        return stored;
      }
    }
  } catch {
    // Ignore storage access errors
  }
  return 'en';
}

export function resolveTheme(theme: ThemeMode): 'light' | 'dark' {
  if (theme === 'system') {
    if (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches
    ) {
      return 'dark';
    }
    return 'light';
  }
  return theme;
}

export function applyThemeToDom(theme: ThemeMode): void {
  const resolved = resolveTheme(theme);
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', resolved);
  }
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage access errors
  }
}

export function applyLanguagePreference(lang: SupportedLanguage): void {
  setFormattingPreferences({ language: lang });
  if (typeof document !== 'undefined') {
    document.documentElement.lang = lang;
  }
  try {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
  } catch {
    // Ignore storage access errors
  }
  if (i18n.isInitialized && i18n.language !== lang) {
    void i18n.changeLanguage(lang);
  }
}

interface PreferencesState {
  themeMode: ThemeMode;
  language: SupportedLanguage;
  setTheme: (mode: ThemeMode) => void;
  setLanguage: (lang: SupportedLanguage) => void;
  syncFromUserSettings: (userSettings: UserSettings) => void;
  resetPreferences: () => void;
}

export const usePreferencesStore = create<PreferencesState>((set, get) => ({
  themeMode: getInitialTheme(),
  language: getInitialLanguage(),
  setTheme: (mode) => {
    applyThemeToDom(mode);
    set({ themeMode: mode });
  },
  setLanguage: (lang) => {
    applyLanguagePreference(lang);
    set({ language: lang });
  },
  syncFromUserSettings: (userSettings) => {
    setFormattingPreferences({
      currency: userSettings.currency,
      language: userSettings.language,
      dateFormat: userSettings.dateFormat,
    });
    applyLanguagePreference(userSettings.language);

    const currentTheme = get().themeMode;
    if (currentTheme !== userSettings.theme) {
      applyThemeToDom(userSettings.theme);
    }

    set({
      language: userSettings.language,
      themeMode: userSettings.theme,
    });
  },
  resetPreferences: () => {
    resetFormattingPreferences();
    applyLanguagePreference('en');
    set({ language: 'en' });
  },
}));

applyThemeToDom(usePreferencesStore.getState().themeMode);

if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
  const colorSchemeQuery = window.matchMedia('(prefers-color-scheme: dark)');
  colorSchemeQuery.addEventListener('change', () => {
    if (usePreferencesStore.getState().themeMode === 'system') {
      applyThemeToDom('system');
    }
  });
}
