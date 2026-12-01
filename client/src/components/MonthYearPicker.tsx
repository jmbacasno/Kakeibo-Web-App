import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from '../services/i18n';
import { getMonthNames } from '../utils/formatters';
import {
  Button,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/common';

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
      <Button
        variant="outline"
        size="iconCircle"
        onPress={handlePrev}
        aria-label={t('picker.previousMonth')}
      >
        <ChevronLeft className="w-4 h-4" />
      </Button>

      <div className="flex items-center gap-0.5 sm:gap-1 px-0.5 sm:px-1">
        <Select
          aria-label={t('picker.month')}
          selectedKey={String(month)}
          onSelectionChange={(key) => {
            if (key !== null) {
              onChange({ month: Number(key), year });
            }
          }}
        >
          <SelectTrigger
            variant="ghost"
            hideChevron
            className="text-base sm:text-lg font-semibold"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent popoverClassName="min-w-40">
            {monthNames.map((name, idx) => (
              <SelectItem key={idx + 1} id={String(idx + 1)} textValue={name}>
                {name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          aria-label={t('picker.year')}
          selectedKey={String(year)}
          onSelectionChange={(key) => {
            if (key !== null) {
              onChange({ month, year: Number(key) });
            }
          }}
        >
          <SelectTrigger
            variant="ghost"
            hideChevron
            className="text-base sm:text-lg font-mono tabular-nums font-semibold"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent popoverClassName="min-w-28">
            {years.map((y) => (
              <SelectItem
                key={y}
                id={String(y)}
                textValue={String(y)}
                className="font-mono tabular-nums"
              >
                {y}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Button
        variant="outline"
        size="iconCircle"
        onPress={handleNext}
        aria-label={t('picker.nextMonth')}
      >
        <ChevronRight className="w-4 h-4" />
      </Button>
    </div>
  );
}
