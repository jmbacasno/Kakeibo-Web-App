import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CalendarRange } from 'lucide-react';
import EmptyState from '../components/EmptyState';
import { DashboardSkeleton } from '../components/LoadingSkeleton';
import NextStepBanner, { getNextStepBannerId } from '../components/NextStepBanner';
import { useAuth } from '../features/auth/authQueries';
import {
  BudgetVsActualGroupedChart,
  CalendarHeatmapChart,
  CumulativeSpendingLineChart,
  DashboardExpenseCard,
  DashboardSummaryCards,
  PreviousMonthReflectionCard,
  SpendingShareDonutChart,
  WeeklyStackedBarsChart,
} from '../features/dashboard/components';
import { useDashboardQuery } from '../features/dashboard/dashboardQueries';
import { resolveDashboardNextStep } from '../features/dashboard/nextStep';
import ExpenseModal from '../features/expenses/components/ExpenseModal';
import { useUserSettingsQuery } from '../features/settings/settingsQueries';
import { getErrorMessage } from '../services/api';
import { useTranslation } from '../services/i18n';
import { usePeriodStore } from '../stores/periodStore';
import { DashboardIncludeOption } from '../types/models';
import { formatMonthYear, getMonthNames } from '../utils/formatters';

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
];

export default function DashboardPage() {
  const navigate = useNavigate();
  const { t, currentLanguage } = useTranslation();
  const { user } = useAuth();
  const selectedMonth = usePeriodStore((state) => state.selectedMonth);
  const selectedYear = usePeriodStore((state) => state.selectedYear);
  const setSelectedPeriod = usePeriodStore((state) => state.setSelectedPeriod);

  const dashboardQuery = useDashboardQuery({
    month: selectedMonth,
    year: selectedYear,
    include: DASHBOARD_PAGE_INCLUDES,
  });
  const { data, isPending: loading, error: queryError, refetch } = dashboardQuery;
  const error = queryError ? getErrorMessage(queryError) : null;
  const { data: userSettings } = useUserSettingsQuery();

  const [expenseModalOpen, setExpenseModalOpen] = useState(false);

  const refreshDashboard = () => {
    void refetch();
  };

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

  const isPlanLocked = reflection?.status === 'COMPLETED';
  const firstDayOfWeek = userSettings?.firstDayOfWeek ?? 0;
  const language = userSettings?.language ?? currentLanguage;
  const monthNames = getMonthNames(language);
  const periodLabel = formatMonthYear(selectedMonth, selectedYear);

  const nextStep = resolveDashboardNextStep({
    selectedMonth,
    selectedYear,
    hasPlan,
    isSealed: isPlanLocked,
    previousMonthPlanSummary,
    previousMonthReflection,
  });

  const bannerConfig = (() => {
    if (!nextStep) return null;

    if (nextStep.status === 'reflectLastMonth') {
      const prevMonthName = monthNames[nextStep.targetMonth - 1];
      return {
        status: nextStep.status,
        title: t('nextStepBanner.reflectLastMonthTitle', { month: prevMonthName }),
        text: t('nextStepBanner.reflectLastMonthText'),
        button: {
          label: t('nextStepBanner.reflectLastMonthButton', { month: prevMonthName }),
          onPress: () => {
            setSelectedPeriod({ month: nextStep.targetMonth, year: nextStep.targetYear });
            navigate('/reflections');
          },
        },
        isDismissable: false,
      };
    }

    if (nextStep.status === 'sealed') {
      const currentMonthName = monthNames[selectedMonth - 1];
      const nextMonthName = monthNames[nextStep.targetMonth - 1];
      return {
        status: nextStep.status,
        title: t('nextStepBanner.sealedTitle', { month: currentMonthName }),
        text: t('nextStepBanner.sealedText'),
        button: {
          label: t('nextStepBanner.sealedButton', { nextMonth: nextMonthName }),
          onPress: () => {
            setSelectedPeriod({ month: nextStep.targetMonth, year: nextStep.targetYear });
            navigate('/plan');
          },
        },
        isDismissable: false,
      };
    }

    if (nextStep.status === 'readyToReflect') {
      const currentMonthName = monthNames[selectedMonth - 1];
      return {
        status: nextStep.status,
        title: t('nextStepBanner.readyToReflectTitle'),
        text: t('nextStepBanner.readyToReflectText', { month: currentMonthName }),
        button: {
          label: t('nextStepBanner.readyToReflectButton'),
          onPress: () => navigate('/reflections'),
        },
        isDismissable: true,
        bannerId: getNextStepBannerId(
          nextStep.status,
          selectedYear,
          selectedMonth,
          user?.id
        ),
      };
    }

    const currentMonthName = monthNames[selectedMonth - 1];
    return {
      status: nextStep.status,
      title: t('nextStepBanner.recordingTitle', {
        days: nextStep.daysLeft ?? 0,
        month: currentMonthName,
      }),
      text: t('nextStepBanner.recordingText'),
      button: {
        label: t('nextStepBanner.recordingButton'),
        onPress: () => setExpenseModalOpen(true),
      },
      isDismissable: true,
      bannerId: getNextStepBannerId(
        nextStep.status,
        selectedYear,
        selectedMonth,
        user?.id
      ),
    };
  })();

  return (
    <div className="space-y-8">
      {bannerConfig && (
        <NextStepBanner
          status={bannerConfig.status}
          title={bannerConfig.title}
          text={bannerConfig.text}
          button={bannerConfig.button}
          isDismissable={bannerConfig.isDismissable}
          bannerId={bannerConfig.bannerId}
        />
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
            <DashboardSummaryCards
              summary={summary}
              incomeCount={plan.incomes.length}
            />

            <div>
              <PreviousMonthReflectionCard
                previousMonthReflection={previousMonthReflection}
                previousMonthPlanSummary={previousMonthPlanSummary}
                selectedMonth={selectedMonth}
                selectedYear={selectedYear}
                language={language}
                onOpenReflection={(m, y) => setSelectedPeriod({ month: m, year: y })}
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
          <section
            aria-label={t('dashboard.expenseListsAria')}
            className="grid grid-cols-1 lg:grid-cols-2 gap-6"
          >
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
