import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarRange, Printer } from 'lucide-react';
import { useAppSelector } from '../app/hooks';
import EmptyState from '../components/EmptyState';
import { CardSkeleton } from '../components/LoadingSkeleton';
import { expenseService } from '../features/expenses/expenseService';
import { planService } from '../features/plans/planService';
import { KAKEIBO_REFLECTION_QUESTIONS } from '../features/reflections/constants';
import { reflectionService } from '../features/reflections/reflectionService';
import { getErrorMessage } from '../services/api';
import { useTranslation } from '../services/i18n';
import { Expense, MonthlyPlan, MonthlyReflection, PlanSummary } from '../types/models';
import {
  formatCurrency,
  formatDateDisplay,
  formatDateTimeDisplay,
  formatMonthYear,
  KAKEIBO_PILLAR_META,
} from '../utils/formatters';

interface MonthlyReportData {
  plan: MonthlyPlan | null;
  summary: PlanSummary | null;
  expenses: Expense[];
  reflection: MonthlyReflection | null;
}

async function fetchAllPlanExpenses(planId: string): Promise<Expense[]> {
  const allExpenses: Expense[] = [];
  let page = 1;
  let totalPages = 1;

  while (page <= totalPages) {
    const res = await expenseService.fetchAll({
      planId,
      sortBy: 'date',
      sortOrder: 'asc',
      page,
      limit: 100,
    });
    allExpenses.push(...res.expenses);
    totalPages = res.pagination.totalPages;
    page += 1;
  }

  return allExpenses;
}

export default function PrintPage() {
  const { t, currentLanguage } = useTranslation();
  const { user } = useAppSelector((state) => state.auth);
  const { selectedMonth, selectedYear } = useAppSelector((state) => state.plans);

  const periodKey = `${selectedYear}-${selectedMonth}`;
  const [reloadTick, setReloadTick] = useState(0);
  const [report, setReport] = useState<MonthlyReportData & { periodKey: string | null }>({
    periodKey: null,
    plan: null,
    summary: null,
    expenses: [],
    reflection: null,
  });
  const [errorState, setErrorState] = useState<{ periodKey: string; message: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    const currentKey = `${selectedYear}-${selectedMonth}`;

    (async () => {
      try {
        const plan = await planService.fetchCurrent({
          month: selectedMonth,
          year: selectedYear,
        });

        if (cancelled) return;

        if (!plan) {
          setErrorState(null);
          setReport({
            periodKey: currentKey,
            plan: null,
            summary: null,
            expenses: [],
            reflection: null,
          });
          return;
        }

        const [summary, expenses, reflections] = await Promise.all([
          planService.fetchSummary(plan.id),
          fetchAllPlanExpenses(plan.id),
          reflectionService.fetchAll({ planId: plan.id }),
        ]);

        if (cancelled) return;

        setErrorState(null);
        setReport({
          periodKey: currentKey,
          plan,
          summary,
          expenses,
          reflection: reflections[0] ?? null,
        });
      } catch (err) {
        if (cancelled) return;
        setErrorState({ periodKey: currentKey, message: getErrorMessage(err) });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [selectedMonth, selectedYear, reloadTick]);

  const error = errorState?.periodKey === periodKey ? errorState.message : null;
  const loading = report.periodKey !== periodKey && !error;

  const loadReport = () => {
    setErrorState(null);
    setReport((prev) => ({ ...prev, periodKey: null }));
    setReloadTick((tick) => tick + 1);
  };

  const { plan, summary, expenses, reflection } = report;

  useEffect(() => {
    if (!plan) return;
    const prevTitle = document.title;
    document.title = `kakeibo-${plan.year}-${String(plan.month).padStart(2, '0')}`;
    return () => {
      document.title = prevTitle;
    };
  }, [plan]);

  const handlePrint = () => {
    window.print();
  };

  const selectedPeriodLabel = formatMonthYear(selectedMonth, selectedYear, currentLanguage);
  const planPeriodLabel = plan ? formatMonthYear(plan.month, plan.year, currentLanguage) : '';

  return (
    <div className="space-y-6 print:space-y-0">
      {/* Screen-Only Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-ink">
            {t('print.title', { period: selectedPeriodLabel })}
          </h2>
          <p className="text-xs text-ink-muted mt-1">{t('print.subtitle')}</p>
        </div>

        <button
          type="button"
          onClick={handlePrint}
          disabled={loading || !plan || !summary}
          className="inline-flex items-center gap-2 px-4 py-2 bg-accent hover:bg-accent-hover text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Printer className="w-4 h-4" />
          <span>{t('print.printButton')}</span>
        </button>
      </div>

      {loading ? (
        <CardSkeleton rows={6} />
      ) : error ? (
        <div
          role="alert"
          className="rounded-xl bg-danger-bg border border-danger-line p-6 text-sm text-danger space-y-3 print:hidden"
        >
          <div>
            <p className="font-medium">{t('print.unableToLoad')}</p>
            <p className="mt-1">{error}</p>
          </div>
          <button
            type="button"
            onClick={loadReport}
            className="px-3.5 py-1.5 text-xs font-medium bg-surface border border-danger-line rounded-lg hover:bg-subtle transition-colors"
          >
            {t('common.tryAgain')}
          </button>
        </div>
      ) : !plan || !summary ? (
        <EmptyState
          icon={CalendarRange}
          title={t('common.noPlanForPeriod', { period: selectedPeriodLabel })}
          description={t('print.noPlanDesc')}
          action={
            <Link
              to="/plan"
              className="inline-flex items-center gap-2 px-4 py-2 bg-accent hover:bg-accent-hover text-white text-sm font-medium rounded-lg"
            >
              {t('common.createMonthlyPlan')}
            </Link>
          }
        />
      ) : (
        <article className="bg-surface border border-line rounded-xl p-6 sm:p-10 space-y-8 print:border-0 print:rounded-none print:p-0 print:space-y-6">
          {/* Document Letterhead */}
          <header className="border-b-2 border-line-strong pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4 print:flex-row print:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                {t('app.ledgerTitle')}
              </p>
              <h1 className="font-serif text-3xl font-semibold text-ink mt-1">
                {planPeriodLabel}
              </h1>
            </div>

            <div className="text-xs text-ink-secondary space-y-1 sm:text-right print:text-right">
              <p className="font-medium text-ink">
                {user
                  ? `${`${user.firstName} ${user.lastName}`.trim()} (${user.email})`
                  : t('app.kakeiboAccount')}
              </p>
              <p className="font-mono tabular-nums text-ink-muted">
                {t('common.generatedOn', { date: formatDateTimeDisplay(new Date()) })}
              </p>
            </div>
          </header>

          {/* How much money do I have? */}
          <section className="space-y-4 print-avoid-break">
            <h2 className="font-serif text-lg font-semibold text-ink border-b-2 border-ink pb-2">
              {t('plan.incomeHeading')}
            </h2>
            {plan.incomes.length === 0 ? (
              <p className="text-xs text-ink-muted py-2">{t('print.noIncomes')}</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full table-fixed text-left border-collapse text-xs">
                  <colgroup>
                    <col className="w-[75%]" />
                    <col className="w-[25%]" />
                  </colgroup>
                  <thead>
                    <tr className="border-b border-line text-ink-muted">
                      <th className="py-2 pr-3 font-medium">{t('print.colIncome')}</th>
                      <th className="py-2 pl-3 text-right font-medium">{t('common.amount')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {plan.incomes.map((inc) => (
                      <tr key={inc.id}>
                        <td className="py-2 pr-3 text-ink font-medium break-words">{inc.source}</td>
                        <td className="py-2 pl-3 text-right font-mono tabular-nums text-ink whitespace-nowrap">
                          {formatCurrency(inc.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 border-line-strong font-semibold">
                      <td className="py-2.5 pr-3 text-ink">
                        {t('print.totalIncome')}
                      </td>
                      <td className="py-2.5 pl-3 text-right font-mono tabular-nums text-success-accent whitespace-nowrap">
                        {formatCurrency(summary.totalIncome)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
          </section>

          {/* What has to be paid no matter what? */}
          <section className="space-y-4 print-avoid-break">
            <h2 className="font-serif text-lg font-semibold text-ink border-b-2 border-ink pb-2">
              {t('plan.fixedHeading')}
            </h2>
            {plan.fixedExpenses.length === 0 ? (
              <p className="text-xs text-ink-muted py-2">{t('print.noFixed')}</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full table-fixed text-left border-collapse text-xs">
                  <colgroup>
                    <col className="w-[75%]" />
                    <col className="w-[25%]" />
                  </colgroup>
                  <thead>
                    <tr className="border-b border-line text-ink-muted">
                      <th className="py-2 pr-3 font-medium">{t('print.colFixExpense')}</th>
                      <th className="py-2 pl-3 text-right font-medium">{t('common.amount')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {plan.fixedExpenses.map((fx) => (
                      <tr key={fx.id}>
                        <td className="py-2 pr-3 text-ink font-medium break-words">{fx.title}</td>
                        <td className="py-2 pl-3 text-right font-mono tabular-nums text-ink whitespace-nowrap">
                          {formatCurrency(fx.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 border-line-strong font-semibold">
                      <td className="py-2.5 pr-3 text-ink">
                        {t('print.totalFixed')}
                      </td>
                      <td className="py-2.5 pl-3 text-right font-mono tabular-nums text-ink whitespace-nowrap">
                        {formatCurrency(summary.totalFixedExpenses)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
          </section>

          {/* How much would I like to save? */}
          <section className="space-y-4 print-avoid-break">
            <h2 className="font-serif text-lg font-semibold text-ink border-b-2 border-ink pb-2">
              {t('plan.savingsHeading')}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 print:grid-cols-2">
              <div className="border border-line-strong rounded-lg p-4 bg-surface-muted/40">
                <p className="text-xs font-medium text-ink-muted">{t('print.savingGoals')}</p>
                <p className="mt-1.5 text-xl font-mono tabular-nums font-semibold text-ink">
                  {formatCurrency(summary.savingsGoal)}
                </p>
              </div>
              <div className="border border-line-strong rounded-lg p-4 bg-surface-muted/40">
                <p className="text-xs font-medium text-ink-muted">{t('print.actualSavings')}</p>
                <p
                  className={`mt-1.5 text-xl font-mono tabular-nums font-semibold ${
                    summary.actualSavings >= 0 ? 'text-accent-text' : 'text-danger-accent'
                  }`}
                >
                  {formatCurrency(summary.actualSavings)}
                </p>
              </div>
            </div>
          </section>

          {/* The Four Pillars */}
          <section className="space-y-4 print-avoid-break">
            <h2 className="font-serif text-lg font-semibold text-ink border-b-2 border-ink pb-2">
              {t('print.theFourPillars')}
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full table-fixed text-left border-collapse text-xs">
                <colgroup>
                  <col className="w-[40%]" />
                  <col className="w-[20%]" />
                  <col className="w-[20%]" />
                  <col className="w-[20%]" />
                </colgroup>
                <thead>
                  <tr className="border-b border-line text-ink-muted">
                    <th className="py-2 pr-3 font-medium">{t('print.colPillar')}</th>
                    <th className="py-2 px-3 text-right font-medium">{t('print.colBudget')}</th>
                    <th className="py-2 px-3 text-right font-medium">{t('print.colSpent')}</th>
                    <th className="py-2 pl-3 text-right font-medium">{t('print.colLeft')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {summary.categoryBreakdown.map((item) => {
                    const meta = KAKEIBO_PILLAR_META[item.category];
                    const overBudget = item.isOverBudget || item.remainingBudget < 0;
                    return (
                      <tr key={item.category}>
                        <td className="py-2.5 pr-3 font-medium text-ink">
                          {t(`pillars.${item.category}.label`)}
                          {meta && currentLanguage !== 'ja' ? (
                            <span className="text-ink-muted font-normal"> · {meta.jp}</span>
                          ) : null}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums text-ink-secondary whitespace-nowrap">
                          {formatCurrency(item.allocatedAmount)}
                        </td>
                        <td
                          className={`py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap ${
                            overBudget ? 'text-danger-accent font-medium' : 'text-ink'
                          }`}
                        >
                          {formatCurrency(item.actualSpent)}
                        </td>
                        <td
                          className={`py-2.5 pl-3 text-right font-mono tabular-nums font-semibold whitespace-nowrap ${
                            overBudget ? 'text-danger-accent' : 'text-success-accent'
                          }`}
                        >
                          {formatCurrency(item.remainingBudget)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-line-strong font-semibold">
                    <td className="py-2.5 pr-3 text-ink">{t('common.total')}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-ink whitespace-nowrap">
                      {formatCurrency(summary.totalAllocatedBudget)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-ink whitespace-nowrap">
                      {formatCurrency(summary.totalVariableExpenses)}
                    </td>
                    <td
                      className={`py-2.5 pl-3 text-right font-mono tabular-nums whitespace-nowrap ${
                        summary.remainingBudget < 0 ? 'text-danger-accent' : 'text-success-accent'
                      }`}
                    >
                      {formatCurrency(summary.remainingBudget)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>

          {/* How much am I spending? */}
          <section className="space-y-4">
            <h2 className="font-serif text-lg font-semibold text-ink border-b-2 border-ink pb-2">
              {t('print.howMuchSpending')}
            </h2>
            {expenses.length === 0 ? (
              <p className="text-xs text-ink-muted py-2">
                {t('print.noVariableExpenses', { period: planPeriodLabel })}
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full table-fixed text-left border-collapse text-xs">
                  <colgroup>
                    <col className="w-[40%]" />
                    <col className="w-[20%]" />
                    <col className="w-[20%]" />
                    <col className="w-[20%]" />
                  </colgroup>
                  <thead>
                    <tr className="border-b border-line text-ink-muted">
                      <th className="py-2 pr-3 font-medium">{t('print.colExpense')}</th>
                      <th className="py-2 px-3 font-medium">{t('print.colPillar')}</th>
                      <th className="py-2 px-3 font-medium">{t('common.date')}</th>
                      <th className="py-2 pl-3 text-right font-medium">{t('common.amount')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {expenses.map((exp) => (
                      <tr key={exp.id}>
                        <td className="py-2 pr-3 text-ink font-medium break-words">
                          <div>{exp.title}</div>
                          {exp.notes && (
                            <p className="text-[11px] font-normal text-ink-muted mt-0.5">
                              {exp.notes}
                            </p>
                          )}
                        </td>
                        <td className="py-2 px-3 text-ink-secondary whitespace-nowrap">
                          {t(`pillars.${exp.category}.label`)}
                        </td>
                        <td className="py-2 px-3 font-mono tabular-nums text-ink-muted whitespace-nowrap">
                          {formatDateDisplay(exp.date)}
                        </td>
                        <td className="py-2 pl-3 text-right font-mono tabular-nums font-medium text-ink whitespace-nowrap">
                          {formatCurrency(exp.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 border-line-strong font-semibold">
                      <td colSpan={3} className="py-2.5 pr-3 text-ink">
                        {t('print.totalExpenses')}
                      </td>
                      <td className="py-2.5 pl-3 text-right font-mono tabular-nums text-ink whitespace-nowrap">
                        {formatCurrency(summary.totalVariableExpenses)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
          </section>

          {/* Month-End Reflection */}
          <section className="space-y-4 print-avoid-break">
            <div className="flex flex-wrap items-baseline justify-between gap-4 border-b-2 border-ink pb-2">
              <div className="flex items-center gap-2.5">
                <h2 className="font-serif text-lg font-semibold text-ink">
                  {t('print.monthEndReflection')}
                </h2>
                {reflection && (
                  <span className="text-xs font-mono uppercase tracking-wide text-ink-muted">
                    ({reflection.status === 'COMPLETED' ? t('common.completed') : t('common.draft')})
                  </span>
                )}
              </div>
              {reflection?.completedAt ? (
                <span className="text-xs font-mono tabular-nums text-ink-muted">
                  {t('reflections.completedDate', {
                    date: formatDateTimeDisplay(reflection.completedAt),
                  })}
                </span>
              ) : reflection?.updatedAt ? (
                <span className="text-xs font-mono tabular-nums text-ink-muted">
                  {t('reflections.lastUpdated', {
                    date: formatDateTimeDisplay(reflection.updatedAt),
                  })}
                </span>
              ) : null}
            </div>
            {reflection ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {KAKEIBO_REFLECTION_QUESTIONS.map((item) => {
                  const note = reflection[item.key];
                  return (
                    <div
                      key={item.key}
                      className="border border-line rounded-lg p-3.5 bg-surface-muted/30 space-y-1.5"
                    >
                      <p className="text-xs font-semibold text-ink">
                        {item.index} {t(item.questionKey)}
                      </p>
                      {note ? (
                        <p className="text-xs text-ink-secondary whitespace-pre-wrap leading-relaxed">
                          {note}
                        </p>
                      ) : (
                        <p className="text-xs text-ink-muted italic">
                          {t('print.noNoteRecorded')}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-ink-muted py-1">
                {t('print.noReflectionYet', { period: planPeriodLabel })}
              </p>
            )}
          </section>
        </article>
      )}
    </div>
  );
}
