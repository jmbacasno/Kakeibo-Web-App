import { KakeiboBudgets, MonthlyPlan } from "../../../domain/entities/monthlyPlan/index.js";
import { CalendarMonth } from "../../../domain/valueObjects/calendarMonth.js";
import { Decimal } from "../../../domain/valueObjects/decimal.js";

export interface AvailablePlanPeriod {
  id: string;
  month: CalendarMonth;
}

export interface MonthlyPlanRepositoryInterface {
  findAllByUserId(userId: string): Promise<MonthlyPlan[]>;
  findAvailablePeriodsByUserId(userId: string): Promise<AvailablePlanPeriod[]>;
  findByIdAndUserId(id: string, userId: string): Promise<MonthlyPlan | null>;
  findByPeriodAndUserId(month: CalendarMonth, userId: string): Promise<MonthlyPlan | null>;
  create(data: {
    userId: string;
    month: CalendarMonth;
    targetSavings: Decimal;
    budgets: KakeiboBudgets;
  }): Promise<MonthlyPlan>;
  update(
    id: string,
    data: {
      targetSavings?: Decimal;
      budgets?: Partial<KakeiboBudgets>;
    }
  ): Promise<MonthlyPlan>;
}
