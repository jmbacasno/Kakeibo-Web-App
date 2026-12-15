import {
  formatCalendarDate,
  formatLocaleMonthYear,
  formatShortCalendarDate,
  formatTimestampDate,
  getCalendarDaysInMonth,
  getCalendarDefaultDateForMonth,
  getCalendarFirstWeekdayOfMonth,
  getCalendarMonthDateBounds,
  getLocaleMonthNames,
  getLocaleOrderedWeekdays,
  getLocaleShortMonthName,
} from '../services/dayjs';
import type {
  FirstDayOfWeek,
  KakeiboCategory,
  SupportedCurrency,
  SupportedDateFormat,
  SupportedLanguage,
} from '../types/models';

export interface PillarMeta {
  key: KakeiboCategory;
  label: string;
  jp: string;
  description: string;
}

export const KAKEIBO_PILLARS: PillarMeta[] = [
  {
    key: 'NEEDS',
    label: 'Needs',
    jp: '必要なもの',
    description: 'Essential living expenses such as groceries, healthcare, and transit',
  },
  {
    key: 'WANTS',
    label: 'Wants',
    jp: '欲しいもの',
    description: 'Discretionary purchases, dining out, hobbies, and leisure',
  },
  {
    key: 'CULTURE',
    label: 'Culture',
    jp: '文化',
    description: 'Learning, books, museums, workshops, and personal growth',
  },
  {
    key: 'UNEXPECTED',
    label: 'Unexpected',
    jp: '予備費',
    description: 'Unplanned repairs, gifts, medical surprises, or emergencies',
  },
];

export const KAKEIBO_PILLAR_META: Record<KakeiboCategory, PillarMeta> = {
  NEEDS: KAKEIBO_PILLARS[0],
  WANTS: KAKEIBO_PILLARS[1],
  CULTURE: KAKEIBO_PILLARS[2],
  UNEXPECTED: KAKEIBO_PILLARS[3],
};

interface FormattingPreferences {
  currency: SupportedCurrency;
  language: SupportedLanguage;
  dateFormat: SupportedDateFormat;
}

const DEFAULT_FORMATTING_PREFERENCES: FormattingPreferences = {
  currency: 'USD',
  language: 'en',
  dateFormat: 'MMM D, YYYY',
};

let activePreferences: FormattingPreferences = { ...DEFAULT_FORMATTING_PREFERENCES };

const ZERO_DECIMAL_CURRENCIES = new Set<SupportedCurrency>(['JPY']);

const CURRENCY_SYMBOLS: Record<SupportedCurrency, string> = {
  USD: '$',
  JPY: '¥',
  EUR: '€',
  GBP: '£',
  PHP: '₱',
  CAD: 'CA$',
  AUD: 'A$',
  SGD: 'S$',
};

export function setFormattingPreferences(prefs: Partial<FormattingPreferences>): void {
  activePreferences = {
    currency: prefs.currency ?? activePreferences.currency,
    language: prefs.language ?? activePreferences.language,
    dateFormat: prefs.dateFormat ?? activePreferences.dateFormat,
  };
}

export function resetFormattingPreferences(): void {
  activePreferences = { ...DEFAULT_FORMATTING_PREFERENCES };
}

export function getActiveCurrency(): SupportedCurrency {
  return activePreferences.currency;
}

export function getActiveLanguage(): SupportedLanguage {
  return activePreferences.language;
}

export function getActiveDateFormat(): SupportedDateFormat {
  return activePreferences.dateFormat;
}

function getLocaleForLanguage(language: SupportedLanguage): string {
  if (language === 'ja') return 'ja-JP';
  if (language === 'fil') return 'fil-PH';
  if (language === 'ceb') return 'ceb-PH';
  return 'en-US';
}

export function getCurrencySymbol(
  currency: SupportedCurrency = activePreferences.currency
): string {
  return CURRENCY_SYMBOLS[currency] ?? currency;
}

export function getCurrencyFractionDigits(
  currency: SupportedCurrency = activePreferences.currency
): number {
  return ZERO_DECIMAL_CURRENCIES.has(currency) ? 0 : 2;
}

export function formatCurrency(
  amount: number | string | null | undefined,
  currencyOverride?: SupportedCurrency,
  languageOverride?: SupportedLanguage
): string {
  const num = Number(amount || 0);
  const currency = currencyOverride ?? activePreferences.currency;
  const language = languageOverride ?? activePreferences.language;
  const digits = getCurrencyFractionDigits(currency);
  const symbol = CURRENCY_SYMBOLS[currency] ?? currency;

  const absFormattedNumber = new Intl.NumberFormat(getLocaleForLanguage(language), {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(Math.abs(num));

  const absFormatted = `${symbol}${absFormattedNumber}`;
  return num < 0 ? `-${absFormatted}` : absFormatted;
}

export function parseAmountInput(raw: string): number {
  const normalized = raw.replace(/,/g, '').trim();
  if (!normalized) return Number.NaN;
  return Number(normalized);
}

export function sanitizeAmountInput(raw: string, allowDecimals = true): string {
  const stripped = raw.replace(/,/g, '').replace(/[^0-9.]/g, '');
  if (!allowDecimals) {
    return stripped.replace(/\./g, '');
  }
  const firstDot = stripped.indexOf('.');
  if (firstDot === -1) return stripped;
  return `${stripped.slice(0, firstDot + 1)}${stripped.slice(firstDot + 1).replace(/\./g, '')}`;
}

export function formatAmountInput(
  value: number | string | null | undefined,
  currencyOverride?: SupportedCurrency
): string {
  if (value === null || value === undefined || value === '') return '';
  const num = typeof value === 'number' ? value : parseAmountInput(String(value));
  if (!Number.isFinite(num)) return String(value);

  const currency = currencyOverride ?? activePreferences.currency;
  const digits = getCurrencyFractionDigits(currency);

  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(num);
}

export function getMonthNames(
  language: SupportedLanguage = activePreferences.language
): readonly string[] {
  return getLocaleMonthNames(language);
}

export function getShortMonthName(
  month: number,
  language: SupportedLanguage = activePreferences.language
): string {
  return getLocaleShortMonthName(month, language);
}

export function formatMonthYear(
  month: number | string,
  year: number | string,
  languageOverride?: SupportedLanguage
): string {
  const language = languageOverride ?? activePreferences.language;
  return formatLocaleMonthYear(month, year, language);
}

export function formatDateDisplay(
  isoDateStr: string | null | undefined,
  formatOverride?: SupportedDateFormat,
  languageOverride?: SupportedLanguage
): string {
  const format = formatOverride ?? activePreferences.dateFormat;
  const language = languageOverride ?? activePreferences.language;
  return formatCalendarDate(isoDateStr, format, language);
}

export function formatShortDateDisplay(
  isoDateStr: string | null | undefined,
  languageOverride?: SupportedLanguage
): string {
  const language = languageOverride ?? activePreferences.language;
  return formatShortCalendarDate(isoDateStr, language);
}

export function formatDateTimeDisplay(
  dateInput: string | Date | null | undefined,
  formatOverride?: SupportedDateFormat,
  languageOverride?: SupportedLanguage
): string {
  const format = formatOverride ?? activePreferences.dateFormat;
  const language = languageOverride ?? activePreferences.language;
  return formatTimestampDate(dateInput, format, language);
}

export function getOrderedWeekdays(
  firstDayOfWeek: FirstDayOfWeek,
  language: SupportedLanguage = activePreferences.language
): string[] {
  return getLocaleOrderedWeekdays(firstDayOfWeek, language);
}

export function getDefaultDateForMonth(month: number, year: number): string {
  return getCalendarDefaultDateForMonth(month, year);
}

export function getMonthDateBounds(month: number, year: number): { min: string; max: string } {
  return getCalendarMonthDateBounds(month, year);
}

export function getDaysInMonth(year: number, month: number): number {
  return getCalendarDaysInMonth(year, month);
}

export function getFirstWeekdayOfMonth(year: number, month: number): number {
  return getCalendarFirstWeekdayOfMonth(year, month);
}
