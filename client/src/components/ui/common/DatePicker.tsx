import { useMemo, useState } from 'react';
import { type CalendarDate, parseDate } from '@internationalized/date';
import { cva, type VariantProps } from 'class-variance-authority';
import { Calendar as CalendarIcon } from 'lucide-react';
import { cn } from '../../../utils/cn';
import { Button } from './Button';
import { Calendar, type CalendarProps } from './Calendar';
import { Popover, PopoverContent, PopoverTrigger } from './Popover';

export const datePickerTriggerVariants = cva(
  'w-full justify-between font-normal text-sm transition-colors',
  {
    variants: {
      variant: {
        default:
          'h-10 px-3.5 py-2 bg-surface border border-line-strong rounded-lg shadow-2xs text-ink hover:bg-subtle/40 data-[hovered]:bg-subtle/40',
        paper:
          'h-auto min-w-0 px-0 py-1.5 bg-transparent border-0 border-b border-line rounded-none text-ink hover:bg-transparent data-[hovered]:bg-transparent focus-visible:outline-none focus-visible:border-accent-text',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

function safeParseDate(isoDate?: string | null): CalendarDate | undefined {
  if (!isoDate) return undefined;
  const clean = isoDate.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(clean)) return undefined;
  try {
    return parseDate(clean);
  } catch {
    return undefined;
  }
}

export interface DatePickerProps
  extends VariantProps<typeof datePickerTriggerVariants> {
  id?: string;
  value?: string | null;
  onChange?: (isoDate: string) => void;
  minValue?: string;
  maxValue?: string;
  firstDayOfWeek?: CalendarProps<CalendarDate>['firstDayOfWeek'];
  formatValue?: (isoDate: string) => string;
  placeholder?: string;
  isDisabled?: boolean;
  isInvalid?: boolean;
  className?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
}

export function DatePicker({
  id,
  value,
  onChange,
  minValue,
  maxValue,
  firstDayOfWeek,
  formatValue,
  placeholder = 'Select date',
  isDisabled = false,
  isInvalid = false,
  variant = 'default',
  className,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
}: DatePickerProps) {
  const [open, setOpen] = useState(false);

  const parsedValue = useMemo(() => safeParseDate(value), [value]);
  const parsedMin = useMemo(() => safeParseDate(minValue), [minValue]);
  const parsedMax = useMemo(() => safeParseDate(maxValue), [maxValue]);

  const displayText = useMemo(() => {
    if (!value) return '';
    return formatValue ? formatValue(value) : value;
  }, [value, formatValue]);

  return (
    <PopoverTrigger isOpen={open} onOpenChange={setOpen}>
      <Button
        id={id}
        data-slot="date-picker-trigger"
        variant="ghost"
        isDisabled={isDisabled}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-invalid={isInvalid || undefined}
        className={cn(
          datePickerTriggerVariants({ variant }),
          isInvalid && 'border-danger-accent',
          className
        )}
      >
        <span className={cn('truncate', !displayText && 'text-ink-placeholder')}>
          {displayText || placeholder}
        </span>
        <CalendarIcon className="w-4 h-4 text-ink-muted shrink-0" />
      </Button>

      <Popover
        data-slot="date-picker-popover"
        placement="bottom start"
        className="w-auto p-0"
      >
        <PopoverContent className="p-3">
          <Calendar
            aria-label={ariaLabel ?? placeholder}
            value={parsedValue ?? null}
            defaultFocusedValue={parsedValue ?? parsedMin}
            minValue={parsedMin}
            maxValue={parsedMax}
            firstDayOfWeek={firstDayOfWeek}
            onChange={(nextDate) => {
              onChange?.(nextDate.toString());
              setOpen(false);
            }}
          />
        </PopoverContent>
      </Popover>
    </PopoverTrigger>
  );
}
