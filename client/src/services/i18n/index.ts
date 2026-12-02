import i18n from "i18next";
import { initReactI18next, useTranslation as useReactTranslation } from "react-i18next";
import { useCallback, useEffect } from "react";
import { usePreferencesStore } from "@/stores/preferencesStore";
import type { SupportedLanguage } from "@/types/models";
import en from "./locales/en.json";
import ja from "./locales/ja.json";
import fil from "./locales/fil.json";
import ceb from "./locales/ceb.json";

export const translations = { en, ja, fil, ceb };

export type TranslationKey = string;

// Initialize i18next
if (!i18n.isInitialized) {
  const storedLang =
    typeof localStorage !== "undefined" ? localStorage.getItem("language") : null;
  const initialLang: SupportedLanguage =
    storedLang === "ja" || storedLang === "fil" || storedLang === "ceb" ? storedLang : "en";

  void i18n.use(initReactI18next).init({
    resources: {
      en: { translation: en },
      ja: { translation: ja },
      fil: { translation: fil },
      ceb: { translation: ceb },
    },
    lng: initialLang,
    fallbackLng: "en",
    interpolation: {
      escapeValue: false, // React protects from XSS
      prefix: "{",
      suffix: "}",
    },
    react: {
      useSuspense: false, // Prevents loading/suspense issues in standard components
    },
  });
}

/**
 * Pure translation function using i18next backend.
 * Natively supports variable interpolation using the configured custom delimiters.
 */
export function translate(
  key: string,
  lang: SupportedLanguage = "en",
  variables?: Record<string, string | number>
): string {
  return i18n.t(key, { lng: lang, defaultValue: key, ...variables });
}

/**
 * Custom translation hook linking react-i18next with Zustand preferences state.
 * Leverages native react-i18next subscription for optimal component re-renders.
 */
export function useTranslation() {
  const currentLanguage = usePreferencesStore((state) => state.language);
  const setLanguageInStore = usePreferencesStore((state) => state.setLanguage);
  const { t: tNative } = useReactTranslation();

  // Reactively sync react-i18next language with the active Zustand language
  useEffect(() => {
    if (i18n.language !== currentLanguage) {
      void i18n.changeLanguage(currentLanguage);
    }
  }, [currentLanguage]);

  const setLanguage = useCallback(
    (lang: SupportedLanguage) => {
      setLanguageInStore(lang);
    },
    [setLanguageInStore]
  );

  const t = useCallback(
    (key: TranslationKey, variables?: Record<string, string | number>): string => {
      return tNative(key, { defaultValue: key, ...variables });
    },
    [tNative]
  );

  return { t, currentLanguage, setLanguage, translations };
}
