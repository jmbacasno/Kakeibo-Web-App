import type {
  FirstDayOfWeek,
  KakeiboCategory,
  SupportedCurrency,
  SupportedDateFormat,
  SupportedLanguage,
} from '../types/models';

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export const SHORT_MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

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
  return 'en-US';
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

  const absFormatted = new Intl.NumberFormat(getLocaleForLanguage(language), {
    style: 'currency',
    currency,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(Math.abs(num));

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

export const JA_MONTH_NAMES = [
  '1月',
  '2月',
  '3月',
  '4月',
  '5月',
  '6月',
  '7月',
  '8月',
  '9月',
  '10月',
  '11月',
  '12月',
] as const;

export function getMonthNames(language: SupportedLanguage = activePreferences.language): readonly string[] {
  return language === 'ja' ? JA_MONTH_NAMES : MONTH_NAMES;
}

export function getShortMonthName(
  month: number,
  language: SupportedLanguage = activePreferences.language
): string {
  const idx = Number(month) - 1;
  if (language === 'ja') {
    return String(month);
  }
  return SHORT_MONTH_NAMES[idx] || String(month);
}

export function formatMonthYear(
  month: number | string,
  year: number | string,
  languageOverride?: SupportedLanguage
): string {
  const m = Number(month);
  const idx = m - 1;
  const language = languageOverride ?? activePreferences.language;
  if (language === 'ja') {
    return `${year}年${m}月`;
  }
  return `${MONTH_NAMES[idx] || month} ${year}`;
}

export function parseIsoDateParts(
  isoDateStr: string | null | undefined
): { year: number; month: number; day: number } | null {
  if (!isoDateStr) return null;
  const clean = String(isoDateStr).slice(0, 10);
  const [year, month, day] = clean.split('-').map(Number);
  if (!year || !month || !day) return null;
  return { year, month, day };
}

export function formatDateDisplay(
  isoDateStr: string | null | undefined,
  formatOverride?: SupportedDateFormat,
  languageOverride?: SupportedLanguage
): string {
  if (!isoDateStr) return '';
  const clean = String(isoDateStr).slice(0, 10);
  const parts = parseIsoDateParts(clean);
  if (!parts) return clean;
  const { year: y, month: m, day: d } = parts;

  const format = formatOverride ?? activePreferences.dateFormat;
  const language = languageOverride ?? activePreferences.language;
  const mm = String(m).padStart(2, '0');
  const dd = String(d).padStart(2, '0');

  switch (format) {
    case 'YYYY-MM-DD':
      return `${y}-${mm}-${dd}`;
    case 'MM/DD/YYYY':
      return `${mm}/${dd}/${y}`;
    case 'DD/MM/YYYY':
      return `${dd}/${mm}/${y}`;
    case 'YYYY年M月D日':
      return `${y}年${m}月${d}日`;
    case 'MMM D, YYYY':
    default:
      if (language === 'ja') {
        return `${y}年${m}月${d}日`;
      }
      return `${SHORT_MONTH_NAMES[m - 1]} ${d}, ${y}`;
  }
}

export function formatDateTimeDisplay(
  dateInput: string | Date | null | undefined,
  formatOverride?: SupportedDateFormat,
  languageOverride?: SupportedLanguage
): string {
  if (!dateInput) return '';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return '';

  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return formatDateDisplay(`${yyyy}-${mm}-${dd}`, formatOverride, languageOverride);
}

export function getOrderedWeekdays(
  firstDayOfWeek: FirstDayOfWeek,
  language: SupportedLanguage = activePreferences.language
): string[] {
  const days =
    language === 'ja'
      ? ['日', '月', '火', '水', '木', '金', '土']
      : language === 'fil'
        ? ['Lin', 'Lun', 'Mar', 'Miy', 'Huw', 'Biy', 'Sab']
        : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  if (firstDayOfWeek === 1) {
    return [...days.slice(1), days[0]];
  }
  if (firstDayOfWeek === 6) {
    return [days[6], ...days.slice(0, 6)];
  }
  return days;
}

export function getDefaultDateForMonth(month: number, year: number): string {
  const now = new Date();
  const isCurrent = now.getMonth() + 1 === Number(month) && now.getFullYear() === Number(year);
  const day = isCurrent ? now.getDate() : 1;
  const mm = String(month).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

export function getMonthDateBounds(month: number, year: number): { min: string; max: string } {
  const mm = String(month).padStart(2, '0');
  const lastDay = new Date(Number(year), Number(month), 0).getDate();
  return {
    min: `${year}-${mm}-01`,
    max: `${year}-${mm}-${String(lastDay).padStart(2, '0')}`,
  };
}
