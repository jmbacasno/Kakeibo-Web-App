import dayjs, { type Dayjs } from 'dayjs';
import localeData from 'dayjs/plugin/localeData';
import 'dayjs/locale/ja';
import 'dayjs/locale/tl-ph';
import './locales/ceb';
import type {
  FirstDayOfWeek,
  SupportedDateFormat,
  SupportedLanguage,
} from '@/types/models';

dayjs.extend(localeData);

export function toDayjsLocale(language: SupportedLanguage): string {
  switch (language) {
    case 'ja':
      return 'ja';
    case 'fil':
      return 'tl-ph';
    case 'ceb':
      return 'ceb';
    default:
      return 'en';
  }
}

export function parseCalendarDate(
  isoDateStr: string | null | undefined
): Dayjs | null {
  if (!isoDateStr) return null;
  const clean = String(isoDateStr).slice(0, 10);
  const parts = clean.split('-').map(Number);
  const [year, month, day] = parts;
  if (!year || !month || !day) return null;

  const localDate = new Date(year, month - 1, day);
  if (
    localDate.getFullYear() !== year ||
    localDate.getMonth() !== month - 1 ||
    localDate.getDate() !== day
  ) {
    return null;
  }

  return dayjs(localDate);
}

export function formatCalendarDate(
  isoDateStr: string | null | undefined,
  format: SupportedDateFormat,
  language: SupportedLanguage
): string {
  if (!isoDateStr) return '';
  const parsed = parseCalendarDate(isoDateStr);
  if (!parsed) return String(isoDateStr).slice(0, 10);

  const effectiveFormat =
    format === 'MMM D, YYYY' && language === 'ja' ? 'YYYY年M月D日' : format;

  return parsed.locale(toDayjsLocale(language)).format(effectiveFormat);
}

export function formatShortCalendarDate(
  isoDateStr: string | null | undefined,
  language: SupportedLanguage
): string {
  if (!isoDateStr) return '';
  const parsed = parseCalendarDate(isoDateStr);
  if (!parsed) return String(isoDateStr).slice(0, 10);

  const shortFormat = language === 'ja' ? 'M月D日' : 'D MMM';
  return parsed.locale(toDayjsLocale(language)).format(shortFormat);
}

export function formatTimestampDate(
  dateInput: string | Date | null | undefined,
  format: SupportedDateFormat,
  language: SupportedLanguage
): string {
  if (!dateInput) return '';
  const parsed = dayjs(dateInput);
  if (!parsed.isValid()) return '';

  const effectiveFormat =
    format === 'MMM D, YYYY' && language === 'ja' ? 'YYYY年M月D日' : format;

  return parsed.locale(toDayjsLocale(language)).format(effectiveFormat);
}

export function getLocaleMonthNames(language: SupportedLanguage): readonly string[] {
  return dayjs().locale(toDayjsLocale(language)).localeData().months();
}

export function getLocaleShortMonthName(
  month: number,
  language: SupportedLanguage
): string {
  const m = Number(month);
  if (language === 'ja') {
    return String(m);
  }
  const monthsShort = dayjs()
    .locale(toDayjsLocale(language))
    .localeData()
    .monthsShort();
  return monthsShort[m - 1] ?? String(m);
}

export function formatLocaleMonthYear(
  month: number | string,
  year: number | string,
  language: SupportedLanguage
): string {
  const m = Number(month);
  const y = Number(year);
  if (!m || !y) return `${month} ${year}`;
  if (language === 'ja') {
    return `${y}年${m}月`;
  }
  return dayjs(new Date(y, m - 1, 1))
    .locale(toDayjsLocale(language))
    .format('MMMM YYYY');
}

export function getLocaleOrderedWeekdays(
  firstDayOfWeek: FirstDayOfWeek,
  language: SupportedLanguage
): string[] {
  const days = [
    ...dayjs().locale(toDayjsLocale(language)).localeData().weekdaysShort(),
  ];
  if (firstDayOfWeek === 1) {
    return [...days.slice(1), days[0]];
  }
  if (firstDayOfWeek === 6) {
    return [days[6], ...days.slice(0, 6)];
  }
  return days;
}

export function getCalendarDefaultDateForMonth(month: number, year: number): string {
  const now = dayjs();
  const targetMonth = Number(month);
  const targetYear = Number(year);
  const isCurrent = now.month() + 1 === targetMonth && now.year() === targetYear;
  const day = isCurrent ? now.date() : 1;
  return dayjs(new Date(targetYear, targetMonth - 1, day)).format('YYYY-MM-DD');
}

export function getCalendarMonthDateBounds(
  month: number,
  year: number
): { min: string; max: string } {
  const start = dayjs(new Date(Number(year), Number(month) - 1, 1)).startOf('month');
  return {
    min: start.format('YYYY-MM-DD'),
    max: start.endOf('month').format('YYYY-MM-DD'),
  };
}

export function getCalendarDaysInMonth(year: number, month: number): number {
  return dayjs(new Date(Number(year), Number(month) - 1, 1)).daysInMonth();
}

export function getCalendarFirstWeekdayOfMonth(year: number, month: number): number {
  return dayjs(new Date(Number(year), Number(month) - 1, 1)).day();
}

export { dayjs };
