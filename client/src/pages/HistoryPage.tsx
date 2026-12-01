import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, History } from 'lucide-react';
import EmptyState from '../components/EmptyState';
import FurikaeriHankoStamp from '../components/FurikaeriHankoStamp';
import KraftEnvelopeCard, { KRAFT_DASHED_BORDER_CLASS } from '../components/KraftEnvelopeCard';
import { CardSkeleton } from '../components/LoadingSkeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/common';
import { usePlansQuery, usePlanSummariesQueries } from '../features/plans/planQueries';
import { useReflectionsQuery } from '../features/reflections/reflectionQueries';
import { useTranslation } from '../services/i18n';
import { usePeriodStore } from '../stores/periodStore';
import { MonthlyPlan, MonthlyReflection, PlanSummary } from '../types/models';
import { formatCurrency, formatMonthYear } from '../utils/formatters';

type HistoryFilter = 'all' | 'sealed' | 'drafts' | 'goal_met' | 'goal_not_met';
type MonthReflectionState = 'sealed' | 'draft' | 'none';

interface HistoryEntry {
  plan: MonthlyPlan;
  reflection: MonthlyReflection | null;
  summary: PlanSummary | null;
  status: MonthReflectionState;
  totalIncome: number;
  totalFixedExpenses: number;
  totalVariableSpent: number;
  actualSavings: number;
  savingsGoal: number;
  goalMet: boolean;
  noteText: string;
}

function TimelineStatusDot({
  status,
  className = '',
}: {
  status: MonthReflectionState;
  className?: string;
}) {
  if (status === 'sealed') {
    return (
      <span
        aria-hidden="true"
        className={`block w-3 h-3 rounded-full bg-[#c94a3f] dark:bg-[#e07a6e] ${className}`}
      />
    );
  }
  if (status === 'draft') {
    return (
      <span
        aria-hidden="true"
        className={`block w-3 h-3 rounded-full border-[1.5px] border-dashed border-[#c94a3f] dark:border-[#e07a6e] bg-[#fffef9] dark:bg-[#1e1d1a] ${className}`}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`block w-3 h-3 rounded-full border border-line-strong bg-surface ${className}`}
    />
  );
}

export default function HistoryPage() {
  const { t, currentLanguage } = useTranslation();

  const storeSelectedYear = usePeriodStore((state) => state.selectedYear);
  const setSelectedPeriod = usePeriodStore((state) => state.setSelectedPeriod);

  const { data: plans = [], isPending: plansLoading } = usePlansQuery();
  const { data: reflections = [], isPending: reflectionsLoading } = useReflectionsQuery();
  const planIds = useMemo(() => plans.map((p) => p.id), [plans]);
  const { summariesByPlanId, isLoading: allSummariesLoading } = usePlanSummariesQueries(planIds);

  const [filter, setFilter] = useState<HistoryFilter>('all');
  const [chosenYear, setChosenYear] = useState<number | null>(null);

  const availableYears = useMemo(() => {
    const years = Array.from(new Set(plans.map((p) => p.year)));
    years.sort((a, b) => b - a);
    return years;
  }, [plans]);

  const activeYear = useMemo(() => {
    if (chosenYear !== null && availableYears.includes(chosenYear)) {
      return chosenYear;
    }
    if (availableYears.includes(storeSelectedYear)) {
      return storeSelectedYear;
    }
    return availableYears[0] ?? storeSelectedYear;
  }, [chosenYear, availableYears, storeSelectedYear]);

  const reflectionByPlanId = useMemo(() => {
    const map = new Map<string, MonthlyReflection>();
    for (const r of reflections) {
      map.set(r.monthlyPlanId, r);
    }
    return map;
  }, [reflections]);

  const yearEntriesDesc = useMemo<HistoryEntry[]>(() => {
    const yearPlans = plans
      .filter((p) => p.year === activeYear)
      .sort((a, b) => b.month - a.month);

    return yearPlans.map((plan) => {
      const reflection = reflectionByPlanId.get(plan.id) ?? null;
      const summary = summariesByPlanId[plan.id] ?? null;

      const status: MonthReflectionState =
        reflection?.status === 'COMPLETED'
          ? 'sealed'
          : reflection?.status === 'DRAFT'
          ? 'draft'
          : 'none';

      const totalIncome =
        summary?.totalIncome ?? plan.incomes.reduce((acc, item) => acc + item.amount, 0);
      const totalFixedExpenses =
        summary?.totalFixedExpenses ??
        plan.fixedExpenses.reduce((acc, item) => acc + item.amount, 0);
      const totalVariableSpent =
        summary?.totalVariableExpenses ??
        (reflection?.status === 'COMPLETED'
          ? (reflection.needsSpent ?? 0) +
            (reflection.wantsSpent ?? 0) +
            (reflection.cultureSpent ?? 0) +
            (reflection.unexpectedSpent ?? 0)
          : 0);
      const actualSavings =
        summary?.actualSavings ??
        (reflection?.status === 'COMPLETED' && reflection.actualSavings !== null
          ? reflection.actualSavings
          : totalIncome - totalFixedExpenses - totalVariableSpent);
      const savingsGoal = summary?.savingsGoal ?? plan.savingsGoal;
      const goalMet = actualSavings >= savingsGoal;

      const noteText =
        [
          reflection?.improvementNote,
          reflection?.spendingNote,
          reflection?.savingsNote,
          reflection?.incomeNote,
        ]
          .find((note) => Boolean(note?.trim()))
          ?.trim() ?? '';

      return {
        plan,
        reflection,
        summary,
        status,
        totalIncome,
        totalFixedExpenses,
        totalVariableSpent,
        actualSavings,
        savingsGoal,
        goalMet,
        noteText,
      };
    });
  }, [plans, activeYear, reflectionByPlanId, summariesByPlanId]);

  const filteredEntries = useMemo(() => {
    switch (filter) {
      case 'sealed':
        return yearEntriesDesc.filter((e) => e.status === 'sealed');
      case 'drafts':
        return yearEntriesDesc.filter((e) => e.status === 'draft');
      case 'goal_met':
        return yearEntriesDesc.filter((e) => e.goalMet);
      case 'goal_not_met':
        return yearEntriesDesc.filter((e) => !e.goalMet);
      case 'all':
      default:
        return yearEntriesDesc;
    }
  }, [yearEntriesDesc, filter]);

  const yearStats = useMemo(() => {
    const totalMonths = yearEntriesDesc.length;
    const totalIncome = yearEntriesDesc.reduce((sum, e) => sum + e.totalIncome, 0);
    const totalFixedExpenses = yearEntriesDesc.reduce((sum, e) => sum + e.totalFixedExpenses, 0);
    const totalSpent = yearEntriesDesc.reduce((sum, e) => sum + e.totalVariableSpent, 0);
    const totalSaved = yearEntriesDesc.reduce((sum, e) => sum + e.actualSavings, 0);
    const averageSaved = totalMonths > 0 ? totalSaved / totalMonths : 0;
    const goalMetCount = yearEntriesDesc.filter((e) => e.goalMet).length;
    const sealedCount = yearEntriesDesc.filter((e) => e.status === 'sealed').length;

    return {
      totalMonths,
      totalIncome,
      totalFixedExpenses,
      totalSpent,
      totalSaved,
      averageSaved,
      goalMetCount,
      sealedCount,
    };
  }, [yearEntriesDesc]);

  const handleSelectPeriod = (month: number, year: number) => {
    setSelectedPeriod({ month, year });
  };

  const filterButtons: Array<{ id: HistoryFilter; labelKey: string }> = [
    { id: 'all', labelKey: 'history.filterAll' },
    { id: 'sealed', labelKey: 'history.filterSealed' },
    { id: 'drafts', labelKey: 'history.filterDrafts' },
    { id: 'goal_met', labelKey: 'history.filterGoalMet' },
    { id: 'goal_not_met', labelKey: 'history.filterGoalNotMet' },
  ];

  const isInitialLoading =
    (plansLoading && plans.length === 0) ||
    (reflectionsLoading && reflections.length === 0) ||
    (allSummariesLoading && plans.some((p) => !summariesByPlanId[p.id]));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-semibold text-ink">{t('history.title')}</h2>
        <p className="text-xs text-ink-muted mt-1">{t('history.subtitle')}</p>
      </div>

      {isInitialLoading ? (
        <CardSkeleton rows={6} />
      ) : plans.length === 0 ? (
        <EmptyState
          icon={History}
          title={t('history.emptyTitle')}
          description={t('history.emptyDesc')}
          action={
            <Link
              to="/plan"
              className="inline-flex items-center gap-2 px-4 py-2 bg-accent hover:bg-accent-hover text-white text-sm font-medium rounded-lg transition-colors"
            >
              {t('common.createMonthlyPlan')}
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Filter bar and chronological timeline */}
          <div className="lg:col-span-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                role="group"
                aria-label={t('history.filterAria')}
                className="flex flex-wrap items-center gap-2"
              >
                {filterButtons.map((btn) => {
                  const active = filter === btn.id;
                  return (
                    <button
                      key={btn.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setFilter(btn.id)}
                      className={`px-3.5 py-1.5 text-xs font-medium rounded-full border transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-accent text-white border-accent'
                          : 'bg-surface text-ink-secondary border-line hover:bg-subtle hover:text-ink'
                      }`}
                    >
                      {t(btn.labelKey)}
                    </button>
                  );
                })}
              </div>

              {availableYears.length > 0 && (
                <Select
                  aria-label={t('picker.year')}
                  selectedKey={String(activeYear)}
                  onSelectionChange={(key) => {
                    if (key !== null) {
                      setChosenYear(Number(key));
                    }
                  }}
                >
                  <SelectTrigger
                    id="history-year-select"
                    className="h-8 px-3 py-1.5 text-xs font-medium font-mono tabular-nums"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent popoverClassName="min-w-24">
                    {availableYears.map((yr) => (
                      <SelectItem
                        key={yr}
                        id={String(yr)}
                        textValue={String(yr)}
                        className="font-mono tabular-nums"
                      >
                        {yr}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            {/* Vertical Timeline */}
            {filteredEntries.length === 0 ? (
              <div className="paper-sheet paper-shadow border border-line rounded-sm p-8 text-center space-y-3">
                <p className="text-sm text-ink-secondary">{t('history.noMatchingMonths')}</p>
                <button
                  type="button"
                  onClick={() => setFilter('all')}
                  className="text-xs font-medium text-accent-text hover:underline"
                >
                  {t('history.showAllInYear', { year: activeYear })}
                </button>
              </div>
            ) : (
              <div className="relative pl-7 sm:pl-8 space-y-5">
                <span
                  aria-hidden="true"
                  className="absolute left-[6px] top-6 bottom-6 w-px bg-line"
                />

                {filteredEntries.map((entry) => {
                  const periodLabel = formatMonthYear(
                    entry.plan.month,
                    entry.plan.year,
                    currentLanguage
                  );

                  const savingsLine =
                    entry.status === 'sealed'
                      ? entry.goalMet
                        ? t('history.savedGoalMet', {
                            saved: formatCurrency(entry.actualSavings),
                            goal: formatCurrency(entry.savingsGoal),
                          })
                        : t('history.savedGoalNotMet', {
                            saved: formatCurrency(entry.actualSavings),
                            goal: formatCurrency(entry.savingsGoal),
                          })
                      : t('history.savedSoFar', {
                          saved: formatCurrency(entry.actualSavings),
                          goal: formatCurrency(entry.savingsGoal),
                        });

                  return (
                    <article
                      key={entry.plan.id}
                      className="relative paper-sheet paper-shadow border border-line rounded-sm p-5 sm:p-6 space-y-3"
                    >
                      <TimelineStatusDot
                        status={entry.status}
                        className="absolute -left-7 sm:-left-8 top-6"
                      />

                      <div className="flex items-start justify-between gap-3">
                        <Link
                          to="/reflections"
                          onClick={() =>
                            handleSelectPeriod(entry.plan.month, entry.plan.year)
                          }
                          className="font-serif text-xl font-semibold text-ink hover:text-accent-text transition-colors text-left"
                        >
                          {periodLabel}
                        </Link>

                        {entry.status === 'sealed' ? (
                          <FurikaeriHankoStamp sealed />
                        ) : entry.status === 'draft' ? (
                          <FurikaeriHankoStamp sealed={false} />
                        ) : (
                          <span className="text-xs text-ink-muted shrink-0">
                            {t('history.notStarted')}
                          </span>
                        )}
                      </div>

                      <div className="paper-ruled-lines min-h-[28px]">
                        <p
                          className={`text-sm leading-[28px] line-clamp-3 ${
                            entry.noteText
                              ? 'text-ink-secondary'
                              : 'text-ink-muted italic'
                          }`}
                        >
                          {entry.noteText || t('history.noReflectionNotes')}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <p className="text-xs text-ink-muted font-mono tabular-nums">
                          {savingsLine}
                        </p>

                        <Link
                          to="/reflections"
                          onClick={() =>
                            handleSelectPeriod(entry.plan.month, entry.plan.year)
                          }
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink underline underline-offset-4 hover:text-accent-text transition-colors whitespace-nowrap"
                        >
                          <span>{t('history.goToMonthsReflection')}</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: Year-to-date summary card matching Reflections' Month at a glance */}
          <aside
            aria-label={t('history.yearSummaryTitle', { year: activeYear })}
            className="lg:col-span-4 pt-2 lg:pt-0 lg:sticky lg:top-24"
          >
            <KraftEnvelopeCard className="space-y-4">
              <div className={`border-b border-dashed ${KRAFT_DASHED_BORDER_CLASS} pb-3`}>
                <h3 className="font-serif text-base font-semibold text-ink">
                  {t('history.yearSummaryTitle', { year: activeYear })}
                </h3>
              </div>

              <div
                className={`space-y-3 text-sm pb-4 border-b border-dashed ${KRAFT_DASHED_BORDER_CLASS}`}
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="text-ink-secondary">{t('history.totalIncome')}</span>
                  <span className="font-mono tabular-nums font-medium text-success">
                    {formatCurrency(yearStats.totalIncome)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <span className="text-ink-secondary">{t('history.fixedExpenses')}</span>
                  <span className="font-mono tabular-nums font-medium text-ink">
                    {formatCurrency(yearStats.totalFixedExpenses)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <span className="text-ink-secondary">{t('history.totalSpent')}</span>
                  <span className="font-mono tabular-nums font-medium text-ink">
                    {formatCurrency(yearStats.totalSpent)}
                  </span>
                </div>

                <div
                  className={`pt-2.5 border-t border-dashed ${KRAFT_DASHED_BORDER_CLASS} space-y-1`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-serif font-medium text-ink">
                      {t('history.totalSaved')}
                    </span>
                    <span
                      className={`font-mono tabular-nums font-semibold ${
                        yearStats.totalSaved < 0
                          ? 'text-danger'
                          : yearStats.totalSaved > 0
                          ? 'text-success'
                          : 'text-ink'
                      }`}
                    >
                      {formatCurrency(yearStats.totalSaved)}
                    </span>
                  </div>
                  <p className="text-right text-xs text-ink-muted font-mono tabular-nums">
                    {t('history.averagePerMonth', {
                      amount: formatCurrency(yearStats.averageSaved),
                    })}
                  </p>
                </div>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-ink-secondary">{t('history.goalMet')}</span>
                  <span className="font-mono tabular-nums font-medium text-ink">
                    {yearStats.totalMonths === 1
                      ? t('history.ofMonthsSingular', {
                          count: yearStats.goalMetCount,
                          total: yearStats.totalMonths,
                        })
                      : t('history.ofMonthsPlural', {
                          count: yearStats.goalMetCount,
                          total: yearStats.totalMonths,
                        })}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <span className="text-ink-secondary">{t('history.reflectionsSealed')}</span>
                  <span className="font-mono tabular-nums font-medium text-ink">
                    {yearStats.totalMonths === 1
                      ? t('history.ofMonthsSingular', {
                          count: yearStats.sealedCount,
                          total: yearStats.totalMonths,
                        })
                      : t('history.ofMonthsPlural', {
                          count: yearStats.sealedCount,
                          total: yearStats.totalMonths,
                        })}
                  </span>
                </div>
              </div>
            </KraftEnvelopeCard>
          </aside>
        </div>
      )}
    </div>
  );
}
