import { useTranslation } from '../../../services/i18n';
import { DashboardPlanSummary } from '../../../types/models';
import { formatCurrency } from '../../../utils/formatters';

export interface DashboardStatCardProps {
  label: string;
  value: string;
  hint: string;
  valueClassName?: string;
}

export function DashboardStatCard({
  label,
  value,
  hint,
  valueClassName = 'text-ink',
}: DashboardStatCardProps) {
  return (
    <div className="paper-sheet paper-shadow border border-line rounded-sm p-5 flex flex-col justify-center">
      <p className="text-xs text-ink-muted">{label}</p>
      <p
        className={`mt-2 text-2xl sm:text-3xl leading-tight font-mono tabular-nums font-semibold ${valueClassName}`}
      >
        {value}
      </p>
      <p className="mt-1.5 text-xs text-ink-muted">{hint}</p>
    </div>
  );
}

export interface DashboardSummaryCardsProps {
  summary: DashboardPlanSummary;
  incomeCount: number;
}

export function DashboardSummaryCards({
  summary,
  incomeCount,
}: DashboardSummaryCardsProps) {
  const { t } = useTranslation();

  const spentClassName =
    summary.totalAllocatedBudget > 0 &&
    summary.totalVariableExpenses > summary.totalAllocatedBudget
      ? 'text-danger-accent'
      : 'text-ink';

  const savingsClassName =
    summary.actualSavings < 0
      ? 'text-danger-accent'
      : summary.actualSavings >= summary.savingsGoal && summary.actualSavings > 0
      ? 'text-success-accent'
      : 'text-ink';

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <DashboardStatCard
        label={t('dashboard.income')}
        value={formatCurrency(summary.totalIncome)}
        valueClassName="text-success-accent"
        hint={
          incomeCount === 1
            ? t('dashboard.incomeHintSingular', { count: incomeCount })
            : t('dashboard.incomeHintPlural', { count: incomeCount })
        }
      />

      <DashboardStatCard
        label={t('dashboard.fixedExpenses')}
        value={formatCurrency(summary.totalFixedExpenses)}
        hint={t('dashboard.fixedExpensesHint')}
      />

      <DashboardStatCard
        label={t('dashboard.spentAmount')}
        value={formatCurrency(summary.totalVariableExpenses)}
        valueClassName={spentClassName}
        hint={t('dashboard.spentAmountHint', {
          budget: formatCurrency(summary.totalAllocatedBudget),
        })}
      />

      <DashboardStatCard
        label={t('dashboard.savingsSoFar')}
        value={formatCurrency(summary.actualSavings)}
        valueClassName={savingsClassName}
        hint={t('dashboard.savingsSoFarHint', {
          goal: formatCurrency(summary.savingsGoal),
        })}
      />
    </div>
  );
}
