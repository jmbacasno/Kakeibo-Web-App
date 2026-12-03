import { ReactNode } from 'react';
import PillarStamp from '../../../components/PillarStamp';
import { useTranslation } from '../../../services/i18n';
import { Expense } from '../../../types/models';
import { formatCurrency, formatShortDateDisplay } from '../../../utils/formatters';
import { PILLAR_APPEARANCE } from '../pillarAppearance';

interface ExpenseSlipCardProps {
  expense: Expense;
  showDate?: boolean;
  showNotes?: boolean;
  isSelected?: boolean;
  clickable?: boolean;
  onClick?: () => void;
  leading?: ReactNode;
  trailing?: ReactNode;
}

export default function ExpenseSlipCard({
  expense,
  showDate = true,
  showNotes = false,
  isSelected = false,
  clickable = false,
  onClick,
  leading,
  trailing,
}: ExpenseSlipCardProps) {
  const { t, currentLanguage } = useTranslation();
  const appearance = PILLAR_APPEARANCE[expense.category];
  const pillarLabel = t(`pillars.${expense.category}.label`);
  const shortDate =
    showDate && expense.date ? formatShortDateDisplay(expense.date, currentLanguage) : '';
  const trimmedNote = showNotes ? expense.notes?.trim() ?? '' : '';

  return (
    <article
      onClick={onClick}
      className={`group w-full min-h-16 rounded-xl bg-surface border overflow-hidden transition-colors flex items-stretch ${
        clickable ? 'cursor-pointer' : ''
      } ${
        isSelected
          ? 'border-accent-text ring-1 ring-accent-text/25'
          : 'border-line hover:border-line-strong'
      }`}
    >
      {/* Left 64px receipt stub with hanko-style stamp */}
      <div
        aria-hidden="true"
        className={`w-16 shrink-0 border-r border-dashed border-line flex items-center justify-center transition-colors ${appearance.stubHoverClass}`}
      >
        <PillarStamp category={expense.category} size="md" />
      </div>

      {/* Right slip body */}
      <div className="flex-1 min-w-0 py-3 pl-4 pr-2 flex items-center gap-2 sm:gap-3">
        {leading}

        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-ink leading-snug truncate">
            {expense.title}
          </p>

          <div className="mt-0.5 flex items-center gap-1.5 text-xs text-ink-muted leading-snug min-w-0 overflow-hidden">
            <span className="shrink-0 whitespace-nowrap">{pillarLabel}</span>
            {shortDate && (
              <>
                <span aria-hidden="true" className="shrink-0">
                  ·
                </span>
                <span className="shrink-0 whitespace-nowrap">{shortDate}</span>
              </>
            )}
            {trimmedNote && (
              <>
                <span aria-hidden="true" className="shrink-0">
                  ·
                </span>
                <span className="min-w-0 truncate">{trimmedNote}</span>
              </>
            )}
          </div>
        </div>

        <span className="[font-family:Georgia,ui-serif,serif] text-lg tabular-nums text-ink text-right min-w-24 shrink-0 whitespace-nowrap">
          {formatCurrency(expense.amount)}
        </span>

        {trailing}
      </div>
    </article>
  );
}
