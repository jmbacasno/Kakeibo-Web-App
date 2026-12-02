import { KeyboardEvent, useRef } from 'react';
import type { SupportedTheme } from '../../../types/models';
import { cn } from '../../../utils/cn';

export interface ThemeOptionItem {
  value: SupportedTheme;
  label: string;
}

export interface ThemeSegmentedControlProps {
  ariaLabel?: string;
  ariaLabelledBy?: string;
  value: SupportedTheme;
  options: ThemeOptionItem[];
  onChange: (theme: SupportedTheme) => void;
}

export default function ThemeSegmentedControl({
  ariaLabel,
  ariaLabelledBy,
  value,
  options,
  onChange,
}: ThemeSegmentedControlProps) {
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      nextIndex = (index + 1) % options.length;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      nextIndex = (index - 1 + options.length) % options.length;
    } else if (e.key === 'Home') {
      nextIndex = 0;
    } else if (e.key === 'End') {
      nextIndex = options.length - 1;
    }

    if (nextIndex !== null) {
      e.preventDefault();
      const nextOption = options[nextIndex];
      onChange(nextOption.value);
      buttonRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <div
      role="radiogroup"
      aria-labelledby={ariaLabelledBy}
      aria-label={ariaLabel}
      className="grid grid-cols-3 gap-1 p-1 w-full bg-subtle border border-line rounded-lg"
    >
      {options.map((opt, index) => {
        const selected = value === opt.value;
        return (
          <button
            key={opt.value}
            ref={(el) => {
              buttonRefs.current[index] = el;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(opt.value)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            className={cn(
              'min-h-11 md:min-h-9 px-2 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors cursor-pointer outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text whitespace-nowrap truncate',
              selected
                ? 'bg-surface text-ink shadow-2xs font-semibold'
                : 'text-ink-muted hover:text-ink'
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
