import { ReactNode } from 'react';
import { Lock } from 'lucide-react';
import { useTranslation } from '../../../services/i18n';
import { Expense } from '../../../types/models';
import { formatCurrency, formatDateDisplay } from '../../../utils/formatters';
import { PILLAR_APPEARANCE } from '../pillarAppearance';

interface ExpenseSlipCardProps {
  expense: Expense;
  showDate?: boolean;
  subtitleExtra?: string;
  showNotes?: boolean;
  isLocked?: boolean;
  isSelected?: boolean;
  isElevated?: boolean;
  clickable?: boolean;
  onClick?: () => void;
  leading?: ReactNode;
  trailing?: ReactNode;
}

export default function ExpenseSlipCard({
  expense,
  showDate = true,
  subtitleExtra = '',
  showNotes = false,
  isLocked = false,
  isSelected = false,
  isElevated = false,
  clickable = false,
  onClick,
  leading,
  trailing,
}: ExpenseSlipCardProps) {
  const { t } = useTranslation();
  const appearance = PILLAR_APPEARANCE[expense.category];
  const pillarLabel = t(`pillars.${expense.category}.label`);
  const datePart = showDate && expense.date ? ` · ${formatDateDisplay(expense.date)}` : '';

  return (
    <article
      onClick={onClick}
      className={`group relative rounded-sm paper-sheet paper-shadow paper-slip-interactive border ${appearance.leftBorderClass} px-4 py-3.5 flex items-center justify-between gap-4 ${
        isElevated ? 'z-20' : ''
      } ${clickable ? 'cursor-pointer' : ''} ${
        isSelected ? 'border-accent-text ring-1 ring-accent-text/25' : 'border-line'
      }`}
    >
      <div className="flex items-start gap-3.5 min-w-0 flex-1">
        {leading}

        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-ink break-words flex items-center gap-1.5">
            <span>{expense.title}</span>
            {isLocked && (
              <Lock
                className="w-3 h-3 text-ink-muted shrink-0"
                aria-label={t('common.monthReflectionCompleted')}
              />
            )}
          </p>

          <p className="text-xs text-ink-muted mt-0.5">
            {pillarLabel}
            {datePart}
            {subtitleExtra}
          </p>

          {showNotes && expense.notes && (
            <p className="text-xs text-ink-secondary mt-1 break-words leading-relaxed">
              {expense.notes}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <span className="text-sm font-mono tabular-nums font-semibold text-ink whitespace-nowrap">
          {formatCurrency(expense.amount)}
        </span>
        {trailing}
      </div>
    </article>
  );
}
