import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarRange,
  Lock,
  Plus,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import EmptyState from '../components/EmptyState';
import FurikaeriHankoStamp from '../components/FurikaeriHankoStamp';
import { DashboardSkeleton } from '../components/LoadingSkeleton';
import SealedMonthBanner from '../components/SealedMonthBanner';
import {
  BudgetVsActualGroupedChart,
  CalendarHeatmapChart,
  CumulativeSpendingLineChart,
  SpendingShareDonutChart,
  WeeklyStackedBarsChart,
} from '../features/dashboard/components/DashboardCharts';
import { fetchDashboard } from '../features/dashboard/dashboardSlice';
import ExpenseModal from '../features/expenses/components/ExpenseModal';
import { PILLAR_APPEARANCE } from '../features/expenses/pillarAppearance';
import { setSelectedPeriod } from '../features/plans/planSlice';
import { useTranslation } from '../services/i18n';
import {
  DashboardIncludeOption,
  DashboardPlanSummary,
  Expense,
  MonthlyReflection,
  SupportedLanguage,
} from '../types/models';
import {
  formatCurrency,
  formatDateDisplay,
  formatMonthYear,
  getMonthNames,
} from '../utils/formatters';

const DASHBOARD_PAGE_INCLUDES: DashboardIncludeOption[] = [
  'plan',
  'planSummary',
  'categoryBreakdown',
  'dailySpending',
  'weeklySpending',
  'topVariableExpenses',
  'recentVariableExpenses',
  'reflection',
  'previousMonthReflection',
  'previousMonthPlanSummary',
  'availableMonths',
];

interface PreviousMonthReflectionCardProps {
  previousMonthReflection: MonthlyReflection | null;
  previousMonthPlanSummary: DashboardPlanSummary | null;
  selectedMonth: number;
  selectedYear: number;
  language: SupportedLanguage;
  onOpenReflection: (month: number, year: number) => void;
}

function PreviousMonthReflectionCard({
  previousMonthReflection,
  previousMonthPlanSummary,
  selectedMonth,
  selectedYear,
  language,
  onOpenReflection,
}: PreviousMonthReflectionCardProps) {
  const { t } = useTranslation();
  const prevMonth = selectedMonth === 1 ? 12 : selectedMonth - 1;
  const prevYear = selectedMonth === 1 ? selectedYear - 1 : selectedYear;
  const monthNames = getMonthNames(language);
  const prevMonthLabel =
    prevYear !== selectedYear
      ? formatMonthYear(prevMonth, prevYear, language)
      : monthNames[prevMonth - 1];
  const prevPeriod = formatMonthYear(prevMonth, prevYear, language);
  const improvementNote = previousMonthReflection?.improvementNote?.trim() || '';

  return (
    <article
      aria-label={t('dashboard.fromLastMonth')}
      className="paper-sheet paper-shadow border border-line rounded-sm p-5 sm:p-6 flex flex-col justify-between gap-4 h-full"
    >
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-ink">
              {t('dashboard.fromLastMonth')}
            </h2>
            <p className="text-xs text-ink-muted mt-1">
              {t('dashboard.fromLastMonthSubtitle', { month: prevMonthLabel })}
            </p>
          </div>

          <FurikaeriHankoStamp
            sealed={previousMonthReflection?.status === 'COMPLETED'}
          />
        </div>

        <div className="paper-ruled-lines h-[84px]">
          <p
            className={`text-sm leading-[28px] line-clamp-3 ${
              improvementNote
                ? 'text-ink-secondary'
                : 'text-ink-muted italic'
            }`}
          >
            {improvementNote
              ? improvementNote
              : previousMonthReflection
              ? t('dashboard.noImprovementNote')
              : t('dashboard.noReflectionForPeriod', { period: prevPeriod })}
          </p>
        </div>

        <p className="text-xs text-ink-muted font-mono tabular-nums">
          {previousMonthPlanSummary
            ? t('dashboard.previousMonthSavings', {
                result: formatCurrency(previousMonthPlanSummary.actualSavings),
                goal: formatCurrency(previousMonthPlanSummary.savingsGoal),
              })
            : t('dashboard.noPreviousPlanSavings', { period: prevPeriod })}
        </p>
      </div>

      <div>
        <Link
          to="/reflections"
          onClick={() => onOpenReflection(prevMonth, prevYear)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink underline underline-offset-4 hover:text-accent-text transition-colors"
        >
          <span>{t('dashboard.readLastMonthsReflection')}</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

interface DashboardExpenseCardProps {
  title: string;
  subtitle: string;
  expenses: Expense[];
  periodLabel: string;
  isPlanLocked: boolean;
  onRecordExpense: () => void;
}

function DashboardExpenseCard({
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

export default function DashboardPage() {
  const dispatch = useAppDispatch();
  const { t, currentLanguage } = useTranslation();
  const { selectedMonth, selectedYear } = useAppSelector((state) => state.plans);
  const { data, loading, error } = useAppSelector((state) => state.dashboard);
  const userSettings = useAppSelector((state) => state.settings.data);

  const [expenseModalOpen, setExpenseModalOpen] = useState(false);

  const refreshDashboard = () => {
    dispatch(
      fetchDashboard({
        month: selectedMonth,
        year: selectedYear,
        include: DASHBOARD_PAGE_INCLUDES,
      })
    );
  };

  useEffect(() => {
    dispatch(
      fetchDashboard({
        month: selectedMonth,
        year: selectedYear,
        include: DASHBOARD_PAGE_INCLUDES,
      })
    );
  }, [dispatch, selectedMonth, selectedYear]);

  if (loading && !data) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return (
      <div className="rounded-xl bg-danger-bg border border-danger-line p-6 text-sm text-danger">
        <p className="font-medium">{t('dashboard.unableToLoad')}</p>
        <p className="mt-1">{error}</p>
      </div>
    );
  }

  const plan = data?.plan || null;
  const summary = data?.planSummary || null;
  const categoryBreakdown = data?.categoryBreakdown || [];
  const hasPlan = Boolean(data?.hasPlan && plan && summary);
  const recentExpenses = (data?.recentVariableExpenses || []).slice(0, 5);
  const largestExpenses = (data?.topVariableExpenses || []).slice(0, 5);
  const dailySpending = data?.dailySpending || [];
  const weeklySpending = data?.weeklySpending || [];
  const reflection = data?.reflection || null;
  const previousMonthReflection = data?.previousMonthReflection || null;
  const previousMonthPlanSummary = data?.previousMonthPlanSummary || null;
  const availableMonths = data?.availableMonths || [];

  const isPlanLocked = reflection?.status === 'COMPLETED';
  const firstDayOfWeek = userSettings?.firstDayOfWeek ?? 0;
  const language = userSettings?.language ?? currentLanguage;
  const monthNames = getMonthNames(language);
  const periodLabel = formatMonthYear(selectedMonth, selectedYear);

  return (
    <div className="space-y-8">
      {/* Contextual Top Summary Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-ink">{periodLabel}</h2>
          <p className="text-xs text-ink-muted mt-1">
            {hasPlan && plan ? t('dashboard.subtitleWithPlan') : t('dashboard.subtitleNoPlan')}
          </p>
        </div>

        {(availableMonths.length > 0 || hasPlan) && (
          <div className="flex items-center gap-3">
            {availableMonths.length > 0 && (
              <div className="hidden md:flex items-center gap-2">
                <label htmlFor="quick-history" className="text-xs text-ink-muted">
                  {t('dashboard.savedPlansLabel')}
                </label>
                <select
                  id="quick-history"
                  value={
                    availableMonths.some(
                      (p) => p.month === selectedMonth && p.year === selectedYear
                    )
                      ? `${selectedYear}-${selectedMonth}`
                      : ''
                  }
                  onChange={(e) => {
                    if (!e.target.value) return;
                    const [y, m] = e.target.value.split('-').map(Number);
                    dispatch(setSelectedPeriod({ month: m, year: y }));
                  }}
                  className="px-2.5 py-1.5 text-xs bg-surface border border-line-strong rounded-lg text-ink focus:outline-none focus:border-accent-text"
                >
                  <option value="">{t('dashboard.jumpToMonth')}</option>
                  {availableMonths.map((p) => (
                    <option key={p.id} value={`${p.year}-${p.month}`}>
                      {formatMonthYear(p.month, p.year)}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {hasPlan && (
              <button
                type="button"
                disabled={isPlanLocked}
                onClick={() => {
                  if (!isPlanLocked) setExpenseModalOpen(true);
                }}
                title={
                  isPlanLocked
                    ? t('dashboard.lockedTooltip')
                    : t('dashboard.recordExpenseTitle')
                }
                className="inline-flex items-center gap-2 px-4 py-2 bg-accent hover:bg-accent-hover text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isPlanLocked ? <Lock className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                <span>
                  {isPlanLocked ? t('common.monthLocked') : t('dashboard.recordExpense')}
                </span>
              </button>
            )}
          </div>
        )}
      </div>

      {hasPlan && isPlanLocked && (
        <SealedMonthBanner month={monthNames[selectedMonth - 1]} />
      )}

      {!hasPlan || !plan || !summary ? (
        <EmptyState
          icon={CalendarRange}
          title={t('common.noPlanForPeriod', { period: periodLabel })}
          description={t('dashboard.noPlanDescription')}
          action={
            <Link
              to="/plan"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-accent hover:bg-accent-hover text-white text-sm font-medium rounded-lg transition-colors"
            >
              <span>{t('dashboard.createPeriodPlan', { period: periodLabel })}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          }
        />
      ) : (
        <>
          {/* 1. Summary Cards (2x2) + Previous Month Reflection */}
          <section
            aria-label={t('dashboard.summaryAriaLabel')}
            className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="paper-sheet paper-shadow border border-line rounded-sm p-5 flex flex-col justify-center">
                <p className="text-xs text-ink-muted">{t('dashboard.income')}</p>
                <p className="mt-2 text-xl font-mono tabular-nums font-semibold text-success-accent">
                  {formatCurrency(summary.totalIncome)}
                </p>
                <p className="mt-1 text-xs text-ink-muted">
                  {plan.incomes.length === 1
                    ? t('dashboard.incomeHintSingular', { count: plan.incomes.length })
                    : t('dashboard.incomeHintPlural', { count: plan.incomes.length })}
                </p>
              </div>

              <div className="paper-sheet paper-shadow border border-line rounded-sm p-5 flex flex-col justify-center">
                <p className="text-xs text-ink-muted">{t('dashboard.fixedExpenses')}</p>
                <p className="mt-2 text-xl font-mono tabular-nums font-semibold text-ink">
                  {formatCurrency(summary.totalFixedExpenses)}
                </p>
                <p className="mt-1 text-xs text-ink-muted">{t('dashboard.fixedExpensesHint')}</p>
              </div>

              <div className="paper-sheet paper-shadow border border-line rounded-sm p-5 flex flex-col justify-center">
                <p className="text-xs text-ink-muted">{t('dashboard.spentAmount')}</p>
                <p
                  className={`mt-2 text-xl font-mono tabular-nums font-semibold ${
                    summary.totalAllocatedBudget > 0 &&
                    summary.totalVariableExpenses > summary.totalAllocatedBudget
                      ? 'text-danger-accent'
                      : 'text-ink'
                  }`}
                >
                  {formatCurrency(summary.totalVariableExpenses)}
                </p>
                <p className="mt-1 text-xs text-ink-muted">
                  {t('dashboard.spentAmountHint', {
                    budget: formatCurrency(summary.totalAllocatedBudget),
                  })}
                </p>
              </div>

              <div className="paper-sheet paper-shadow border border-line rounded-sm p-5 flex flex-col justify-center">
                <p className="text-xs text-ink-muted">{t('dashboard.savingsSoFar')}</p>
                <p
                  className={`mt-2 text-xl font-mono tabular-nums font-semibold ${
                    summary.actualSavings < 0
                      ? 'text-danger-accent'
                      : summary.actualSavings >= summary.savingsGoal && summary.actualSavings > 0
                      ? 'text-success-accent'
                      : 'text-ink'
                  }`}
                >
                  {formatCurrency(summary.actualSavings)}
                </p>
                <p className="mt-1 text-xs text-ink-muted">
                  {t('dashboard.savingsSoFarHint', {
                    goal: formatCurrency(summary.savingsGoal),
                  })}
                </p>
              </div>
            </div>

            <div>
              <PreviousMonthReflectionCard
                previousMonthReflection={previousMonthReflection}
                previousMonthPlanSummary={previousMonthPlanSummary}
                selectedMonth={selectedMonth}
                selectedYear={selectedYear}
                language={language}
                onOpenReflection={(m, y) => dispatch(setSelectedPeriod({ month: m, year: y }))}
              />
            </div>
          </section>

          {/* 2. Budget vs. Actual */}
          <section
            aria-label={t('dashboard.budgetVsActualAria')}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            <div className="lg:col-span-8 flex">
              <div className="w-full">
                <BudgetVsActualGroupedChart categoryBreakdown={categoryBreakdown} />
              </div>
            </div>
            <div className="lg:col-span-4 flex">
              <div className="w-full">
                <SpendingShareDonutChart
                  categoryBreakdown={categoryBreakdown}
                  totalVariableExpenses={summary.totalVariableExpenses}
                />
              </div>
            </div>
          </section>

          {/* 3. Spending Pace, Daily Spending, & Weekly Breakdown */}
          <section
            aria-label={t('dashboard.analyticsAria')}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6"
          >
            <CumulativeSpendingLineChart dailySpending={dailySpending} />
            <CalendarHeatmapChart
              dailySpending={dailySpending}
              month={selectedMonth}
              year={selectedYear}
              firstDayOfWeek={firstDayOfWeek}
              language={language}
            />
            <WeeklyStackedBarsChart weeklySpending={weeklySpending} />
          </section>

          {/* 4. Lists: Largest Expenses & Recent Expenses */}
          <section aria-label={t('dashboard.expenseListsAria')} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <DashboardExpenseCard
              title={t('dashboard.largestExpenses')}
              subtitle={t('dashboard.largestExpensesSubtitle')}
              expenses={largestExpenses}
              periodLabel={periodLabel}
              isPlanLocked={isPlanLocked}
              onRecordExpense={() => setExpenseModalOpen(true)}
            />
            <DashboardExpenseCard
              title={t('dashboard.recentExpenses')}
              subtitle={t('dashboard.recentExpensesSubtitle')}
              expenses={recentExpenses}
              periodLabel={periodLabel}
              isPlanLocked={isPlanLocked}
              onRecordExpense={() => setExpenseModalOpen(true)}
            />
          </section>
        </>
      )}

      {hasPlan && plan && !isPlanLocked && (
        <ExpenseModal
          open={expenseModalOpen}
          onClose={() => setExpenseModalOpen(false)}
          plan={plan}
          onSuccess={refreshDashboard}
        />
      )}
    </div>
  );
}
