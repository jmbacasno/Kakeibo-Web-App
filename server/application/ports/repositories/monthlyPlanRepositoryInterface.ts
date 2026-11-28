import { KakeiboBudgets, MonthlyPlan } from "../../../domain/entities/monthlyPlan/index.js";
import { CalendarMonth } from "../../../domain/valueObjects/calendarMonth.js";
import { Decimal } from "../../../domain/valueObjects/decimal.js";

export interface AvailablePlanPeriod {
  id: number;
  month: CalendarMonth;
}

export interface MonthlyPlanRepositoryInterface {
  findAllByUserId(userId: number): Promise<MonthlyPlan[]>;
  findAvailablePeriodsByUserId(userId: number): Promise<AvailablePlanPeriod[]>;
  findByIdAndUserId(id: number, userId: number): Promise<MonthlyPlan | null>;
  findByPeriodAndUserId(month: CalendarMonth, userId: number): Promise<MonthlyPlan | null>;
  create(data: {
    userId: number;
    month: CalendarMonth;
    targetSavings: Decimal;
    budgets: KakeiboBudgets;
  }): Promise<MonthlyPlan>;
  update(
    id: number,
    data: {
      targetSavings?: Decimal;
      budgets?: Partial<KakeiboBudgets>;
    }
  ): Promise<MonthlyPlan>;
}
