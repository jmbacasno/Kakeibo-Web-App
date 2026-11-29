import { UnitOfWorkInterface } from "../ports/repositories/unitOfWorkInterface.js";
import { FinancialCalculator } from "../../domain/services/financialCalculator.js";
import { CalendarMonth } from "../../domain/valueObjects/calendarMonth.js";
import {
  DASHBOARD_INCLUDE_OPTIONS,
  DashboardDTO,
  DashboardIncludeOption,
  DashboardQueryDTO,
} from "../dtos/dashboardDTO.js";
import { VariableExpenseDTO } from "../dtos/variableExpenseDTO.js";
import { MonthlyPlanDTO } from "../dtos/monthlyPlanDTO.js";
import { MonthlyReflectionDTO } from "../dtos/monthlyReflectionDTO.js";

const DEFAULT_EXPENSE_LIST_LIMIT = 5;

export class DashboardService {
  constructor(private readonly uow: UnitOfWorkInterface) {}

  async getDashboard(userId: string, query: DashboardQueryDTO): Promise<DashboardDTO> {
    const now = new Date();
    const period = CalendarMonth.fromParts(
      query.year ?? now.getFullYear(),
      query.month ?? now.getMonth() + 1
    );

    const includes = new Set<DashboardIncludeOption>(
      query.include && query.include.length > 0
        ? query.include
        : DASHBOARD_INCLUDE_OPTIONS
    );

    const needsAvailableMonths = includes.has("availableMonths");
    const needsPreviousReflection = includes.has("previousMonthReflection");
    const needsPreviousPlanSummary = includes.has("previousMonthPlanSummary");
    const needsWeeklySpending = includes.has("weeklySpending");
    const needsReflection = includes.has("reflection");

    const previousPeriod = period.previous();

    const [plan, availablePeriods, previousReflections, previousPlan, userSettings] =
      await Promise.all([
        this.uow.monthlyPlans.findByPeriodAndUserId(period, userId),
        needsAvailableMonths
          ? this.uow.monthlyPlans.findAvailablePeriodsByUserId(userId)
          : Promise.resolve([]),
        needsPreviousReflection
          ? this.uow.monthlyReflections.findManyByUserId(userId, {
              month: previousPeriod.month,
              year: previousPeriod.year,
            })
          : Promise.resolve([]),
        needsPreviousPlanSummary
          ? this.uow.monthlyPlans.findByPeriodAndUserId(previousPeriod, userId)
          : Promise.resolve(null),
        needsWeeklySpending
          ? this.uow.userSettings.findByUserId(userId)
          : Promise.resolve(null),
      ]);

    const result: DashboardDTO = {
      month: period.month,
      year: period.year,
      hasPlan: Boolean(plan),
    };

    const previousPlanExpenses =
      needsPreviousPlanSummary && previousPlan
        ? await this.uow.variableExpenses.findAllByPlanIdAndUserId(previousPlan.id!, userId)
        : [];

    const previousPlanSummary = needsPreviousPlanSummary
      ? previousPlan
        ? new FinancialCalculator(previousPlan, previousPlanExpenses).getPlanSummary()
        : null
      : undefined;

    if (!plan) {
      if (includes.has("plan")) result.plan = null;
      if (includes.has("planSummary")) result.planSummary = null;
      if (includes.has("categoryBreakdown")) result.categoryBreakdown = [];
      if (includes.has("dailySpending")) result.dailySpending = [];
      if (includes.has("weeklySpending")) result.weeklySpending = [];
      if (includes.has("topVariableExpenses")) result.topVariableExpenses = [];
      if (includes.has("recentVariableExpenses")) result.recentVariableExpenses = [];
      if (includes.has("reflection")) result.reflection = null;
      if (needsPreviousReflection) {
        result.previousMonthReflection = previousReflections[0]
          ? MonthlyReflectionDTO.fromEntity(previousReflections[0])
          : null;
      }
      if (needsPreviousPlanSummary) {
        result.previousMonthPlanSummary = previousPlanSummary;
      }
      if (needsAvailableMonths) {
        result.availableMonths = availablePeriods.map((p) => ({
          id: p.id,
          month: p.month.month,
          year: p.month.year,
        }));
      }
      return result;
    }

    const needsCalculator =
      includes.has("planSummary") ||
      includes.has("categoryBreakdown") ||
      includes.has("dailySpending") ||
      includes.has("weeklySpending") ||
      includes.has("topVariableExpenses") ||
      includes.has("recentVariableExpenses");

    const [planExpenses, currentReflection] = await Promise.all([
      needsCalculator
        ? this.uow.variableExpenses.findAllByPlanIdAndUserId(plan.id!, userId)
        : Promise.resolve([]),
      needsReflection
        ? this.uow.monthlyReflections.findByPlanId(plan.id!)
        : Promise.resolve(null),
    ]);

    const calculator = needsCalculator ? new FinancialCalculator(plan, planExpenses) : null;

    if (includes.has("plan")) {
      result.plan = MonthlyPlanDTO.fromEntity(plan);
    }
    if (includes.has("planSummary") && calculator) {
      result.planSummary = calculator.getPlanSummary();
    }
    if (includes.has("categoryBreakdown") && calculator) {
      result.categoryBreakdown = calculator.getCategoryBreakdown();
    }
    if (includes.has("dailySpending") && calculator) {
      result.dailySpending = calculator.getDailySpending();
    }
    if (includes.has("weeklySpending") && calculator) {
      const firstDayOfWeek = userSettings?.firstDayOfWeek === 1 ? 1 : 0;
      result.weeklySpending = calculator.getWeeklySpending(firstDayOfWeek);
    }
    if (includes.has("topVariableExpenses") && calculator) {
      result.topVariableExpenses = calculator
        .getTopExpenses(DEFAULT_EXPENSE_LIST_LIMIT)
        .map((e) => VariableExpenseDTO.fromEntity(e));
    }
    if (includes.has("recentVariableExpenses") && calculator) {
      result.recentVariableExpenses = calculator
        .getRecentExpenses(DEFAULT_EXPENSE_LIST_LIMIT)
        .map((e) => VariableExpenseDTO.fromEntity(e));
    }
    if (needsReflection) {
      result.reflection = currentReflection
        ? MonthlyReflectionDTO.fromEntity(currentReflection)
        : null;
    }
    if (needsPreviousReflection) {
      result.previousMonthReflection = previousReflections[0]
        ? MonthlyReflectionDTO.fromEntity(previousReflections[0])
        : null;
    }
    if (needsPreviousPlanSummary) {
      result.previousMonthPlanSummary = previousPlanSummary;
    }
    if (needsAvailableMonths) {
      result.availableMonths = availablePeriods.map((p) => ({
        id: p.id,
        month: p.month.month,
        year: p.month.year,
      }));
    }

    return result;
  }
}
