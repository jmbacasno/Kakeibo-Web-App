import type { NextStepStatus } from '../../components/NextStepBanner';
import type { DashboardPlanSummary, MonthlyReflection } from '../../types/models';
import { getDaysInMonth } from '../../utils/formatters';

export interface PeriodCoordinates {
  month: number;
  year: number;
}

export interface DashboardNextStep {
  status: NextStepStatus;
  targetMonth: number;
  targetYear: number;
  daysLeft?: number;
  isDismissable: boolean;
}

export function getPreviousPeriod(month: number, year: number): PeriodCoordinates {
  if (month === 1) {
    return { month: 12, year: year - 1 };
  }
  return { month: month - 1, year };
}

export function getNextPeriod(month: number, year: number): PeriodCoordinates {
  if (month === 12) {
    return { month: 1, year: year + 1 };
  }
  return { month: month + 1, year };
}

export function resolveDashboardNextStep(params: {
  selectedMonth: number;
  selectedYear: number;
  hasPlan: boolean;
  isSealed: boolean;
  previousMonthPlanSummary: DashboardPlanSummary | null;
  previousMonthReflection: MonthlyReflection | null;
  today?: Date;
}): DashboardNextStep | null {
  const {
    selectedMonth,
    selectedYear,
    hasPlan,
    isSealed,
    previousMonthPlanSummary,
    previousMonthReflection,
    today = new Date(),
  } = params;

  if (hasPlan && isSealed) {
    const nextPeriod = getNextPeriod(selectedMonth, selectedYear);
    return {
      status: 'sealed',
      targetMonth: nextPeriod.month,
      targetYear: nextPeriod.year,
      isDismissable: false,
    };
  }

  if (previousMonthPlanSummary && !previousMonthReflection) {
    const prevPeriod = getPreviousPeriod(selectedMonth, selectedYear);
    return {
      status: 'reflectLastMonth',
      targetMonth: prevPeriod.month,
      targetYear: prevPeriod.year,
      isDismissable: false,
    };
  }

  if (!hasPlan) {
    return null;
  }

  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth() + 1;
  const selectedKey = selectedYear * 12 + selectedMonth;
  const currentKey = currentYear * 12 + currentMonth;

  if (selectedKey < currentKey) {
    return {
      status: 'readyToReflect',
      targetMonth: selectedMonth,
      targetYear: selectedYear,
      isDismissable: true,
    };
  }

  if (selectedKey === currentKey) {
    const daysLeft = Math.max(
      0,
      getDaysInMonth(selectedYear, selectedMonth) - today.getDate()
    );
    if (daysLeft <= 3) {
      return {
        status: 'readyToReflect',
        targetMonth: selectedMonth,
        targetYear: selectedYear,
        daysLeft,
        isDismissable: true,
      };
    }

    return {
      status: 'recording',
      targetMonth: selectedMonth,
      targetYear: selectedYear,
      daysLeft,
      isDismissable: true,
    };
  }

  return null;
}
