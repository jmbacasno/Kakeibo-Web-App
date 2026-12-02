import { Link } from 'react-router-dom';
import { useTranslation } from '../../../services/i18n';
import { Expense } from '../../../types/models';
import { formatCurrency, formatDateDisplay } from '../../../utils/formatters';
import { PILLAR_APPEARANCE } from '../../expenses/pillarAppearance';

export interface DashboardExpenseCardProps {
  title: string;
  subtitle: string;
  expenses: Expense[];
  periodLabel: string;
  isPlanLocked: boolean;
  onRecordExpense: () => void;
}

export function DashboardExpenseCard({
  title,
  subtitle,
  expenses,
  periodLabel,
  isPlanLocked,
  onRecordExpense,
}: DashboardExpenseCardProps) {
  const { t } = useTranslation();

  return (
    <div className="paper-sheet paper-shadow border border-line rounded-sm p-6">
      <div className="flex items-center justify-between gap-4 mb-5">
        <div>
          <h2 className="text-sm font-semibold text-ink">{title}</h2>
          <p className="text-xs text-ink-muted mt-0.5">{subtitle}</p>
        </div>
        <Link
          to="/expenses"
          className="text-xs font-medium text-accent-text hover:underline whitespace-nowrap"
        >
          {t('dashboard.viewAll')}
        </Link>
      </div>

      {expenses.length === 0 ? (
        <div className="py-8 text-center">
          <p className="text-xs text-ink-muted">
            {t('dashboard.noExpensesForPeriod', { period: periodLabel })}
          </p>
          {!isPlanLocked && (
            <button
              type="button"
              onClick={onRecordExpense}
              className="mt-3 text-xs font-medium text-accent-text hover:underline"
            >
              {t('dashboard.recordFirstExpense')}
            </button>
          )}
        </div>
      ) : (
        <ul className="divide-y divide-line">
          {expenses.map((exp) => {
            const appearance = PILLAR_APPEARANCE[exp.category];
            const pillarLabel = t(`pillars.${exp.category}.label`);
            const datePart = exp.date ? ` · ${formatDateDisplay(exp.date)}` : '';

            return (
              <li
                key={exp.id}
                className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${appearance.dotClass}`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-ink truncate">{exp.title}</p>
                    <p className="text-xs text-ink-muted mt-0.5 truncate">
                      {pillarLabel}
                      {datePart}
                    </p>
                  </div>
                </div>

                <span className="text-sm font-mono tabular-nums font-semibold text-ink whitespace-nowrap shrink-0">
                  {formatCurrency(exp.amount)}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
