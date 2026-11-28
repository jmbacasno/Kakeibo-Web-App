import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from '../services/i18n';
import { getMonthNames } from '../utils/formatters';

interface MonthYearPickerProps {
  month: number;
  year: number;
  onChange: (period: { month: number; year: number }) => void;
}

export default function MonthYearPicker({ month, year, onChange }: MonthYearPickerProps) {
  const { t, currentLanguage } = useTranslation();
  const monthNames = getMonthNames(currentLanguage);

  const handlePrev = () => {
    if (month === 1) {
      onChange({ month: 12, year: year - 1 });
    } else {
      onChange({ month: month - 1, year });
    }
  };

  const handleNext = () => {
    if (month === 12) {
      onChange({ month: 1, year: year + 1 });
    } else {
      onChange({ month: month + 1, year });
    }
  };

  const currentYear = new Date().getFullYear();
  const years: number[] = [];
  for (let y = currentYear - 4; y <= currentYear + 2; y += 1) {
    years.push(y);
  }
  if (!years.includes(year)) years.push(year);
  years.sort((a, b) => a - b);

  return (
    <div className="inline-flex items-center gap-1.5 sm:gap-2">
      <button
        type="button"
        onClick={handlePrev}
        aria-label={t('picker.previousMonth')}
        className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-surface border border-line-strong inline-flex items-center justify-center text-ink-secondary hover:bg-subtle hover:text-ink transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-accent-text"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>

      <div className="flex items-center gap-0.5 sm:gap-1 px-0.5 sm:px-1">
        <label htmlFor="period-month" className="sr-only">
          {t('picker.month')}
        </label>
        <select
          id="period-month"
          value={month}
          onChange={(e) => onChange({ month: Number(e.target.value), year })}
          className="bg-transparent py-1 px-1.5 rounded-md text-base sm:text-lg font-semibold text-ink hover:bg-subtle/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-text/40 cursor-pointer"
        >
          {monthNames.map((name, idx) => (
            <option key={idx + 1} value={idx + 1} className="bg-surface text-ink text-sm font-medium">
              {name}
            </option>
          ))}
        </select>

        <label htmlFor="period-year" className="sr-only">
          {t('picker.year')}
        </label>
        <select
          id="period-year"
          value={year}
          onChange={(e) => onChange({ month, year: Number(e.target.value) })}
          className="bg-transparent py-1 px-1.5 rounded-md text-base sm:text-lg font-mono tabular-nums font-semibold text-ink hover:bg-subtle/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-text/40 cursor-pointer"
        >
          {years.map((y) => (
            <option key={y} value={y} className="bg-surface text-ink text-sm font-medium">
              {y}
            </option>
          ))}
        </select>
      </div>

      <button
        type="button"
        onClick={handleNext}
        aria-label={t('picker.nextMonth')}
        className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-surface border border-line-strong inline-flex items-center justify-center text-ink-secondary hover:bg-subtle hover:text-ink transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-accent-text"
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
}
