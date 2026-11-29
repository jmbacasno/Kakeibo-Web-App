import {
  CategoryBreakdownEntry,
  DailySpendingItem,
  PlanSummaryMetrics,
  WeeklySpendingItem,
} from "../../domain/services/financialCalculator.js";
import { VariableExpenseDTO } from "./variableExpenseDTO.js";
import { MonthlyPlanDTO } from "./monthlyPlanDTO.js";
import { MonthlyReflectionDTO } from "./monthlyReflectionDTO.js";

export const DASHBOARD_INCLUDE_OPTIONS = [
  "plan",
  "planSummary",
  "categoryBreakdown",
  "dailySpending",
  "weeklySpending",
  "topVariableExpenses",
  "recentVariableExpenses",
  "reflection",
  "previousMonthReflection",
  "previousMonthPlanSummary",
  "availableMonths",
] as const;

export type DashboardIncludeOption = (typeof DASHBOARD_INCLUDE_OPTIONS)[number];

export interface DashboardQueryDTO {
  month?: number;
  year?: number;
  include?: DashboardIncludeOption[];
}

export interface AvailableMonthItemDTO {
  id: string;
  month: number;
  year: number;
}
export type DashboardPlanSummaryDTO = PlanSummaryMetrics;
export type CategoryBreakdownItemDTO = CategoryBreakdownEntry;
export type DailySpendingItemDTO = DailySpendingItem;
export type WeeklySpendingItemDTO = WeeklySpendingItem;

export interface DashboardDTO {
  month: number;
  year: number;
  hasPlan: boolean;
  plan?: MonthlyPlanDTO | null;
  planSummary?: DashboardPlanSummaryDTO | null;
  categoryBreakdown?: CategoryBreakdownItemDTO[];
  dailySpending?: DailySpendingItemDTO[];
  weeklySpending?: WeeklySpendingItemDTO[];
  topVariableExpenses?: VariableExpenseDTO[];
  recentVariableExpenses?: VariableExpenseDTO[];
  reflection?: MonthlyReflectionDTO | null;
  previousMonthReflection?: MonthlyReflectionDTO | null;
  previousMonthPlanSummary?: DashboardPlanSummaryDTO | null;
  availableMonths?: AvailableMonthItemDTO[];
}
