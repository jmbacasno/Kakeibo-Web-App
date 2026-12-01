import { useMemo } from 'react';
import { useTranslation } from '../../../services/i18n';
import { CategoryBreakdownEntry } from '../../../types/models';
import { formatCurrency } from '../../../utils/formatters';
import { PILLAR_APPEARANCE } from '../../expenses/pillarAppearance';
import { CHART_CARD_CLASS, normalizeCategoryBreakdown } from './chartTheme';

export function BudgetVsActualGroupedChart({
  categoryBreakdown,
}: {
  categoryBreakdown: CategoryBreakdownEntry[];
}) {
  const { t } = useTranslation();
  const items = useMemo(
    () => normalizeCategoryBreakdown(categoryBreakdown, t),
    [categoryBreakdown, t]
  );

  return (
    <div className={CHART_CARD_CLASS}>
      <div className="mb-4">
        <h2 className="text-sm font-semibold text-ink">{t('charts.budgetVsActual')}</h2>
        <p className="text-xs text-ink-muted mt-0.5">{t('charts.budgetVsActualSubtitle')}</p>
      </div>

      <div className="space-y-5 my-auto py-1">
        {items.map((item) => {
          const appearance = PILLAR_APPEARANCE[item.category];
          const fillPercent =
            item.allocatedAmount > 0
              ? Math.min(100, Math.max(0, (item.actualSpent / item.allocatedAmount) * 100))
              : item.actualSpent > 0
              ? 100
              : 0;
          const utilText = item.hasZeroAllocation
            ? item.actualSpent > 0
              ? t('charts.noBudget')
              : '0%'
            : t('charts.percentUsed', { percent: item.utilizationPercent.toFixed(0) });
          const statusText =
            item.remainingBudget < 0
              ? t('charts.overBudgetAmount', {
                  amount: formatCurrency(Math.abs(item.remainingBudget)),
                })
              : t('charts.remainingAmount', {
                  amount: formatCurrency(item.remainingBudget),
                });

          return (
            <div
              key={item.category}
              title={`${item.categoryName}: ${utilText} · ${statusText}`}
            >
              <div className="flex items-center justify-between gap-3 text-sm">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`w-2.5 h-2.5 rounded-full shrink-0 ${appearance.dotClass}`}
                    aria-hidden="true"
                  />
                  <span className="font-medium text-ink truncate">{item.categoryName}</span>
                </div>

                <span className="font-mono tabular-nums text-xs sm:text-sm text-ink whitespace-nowrap shrink-0">
                  {formatCurrency(item.actualSpent)}{' '}
                  <span className="text-ink-muted">/</span>{' '}
                  {formatCurrency(item.allocatedAmount)}
                </span>
              </div>

              <div
                role="progressbar"
                aria-label={item.categoryName}
                aria-valuenow={Math.round(fillPercent)}
                aria-valuemin={0}
                aria-valuemax={100}
                className="mt-2 h-2 w-full rounded-full bg-subtle overflow-hidden"
              >
                <div
                  className={`h-full rounded-full transition-all duration-300 ${appearance.dotClass}`}
                  style={{ width: `${fillPercent}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
