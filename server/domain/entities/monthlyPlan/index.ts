import { DomainError } from "../../errors.js";
import { CalendarDate } from "../../valueObjects/calendarDate.js";
import { CalendarMonth } from "../../valueObjects/calendarMonth.js";
import { Decimal, toDecimal } from "../../valueObjects/decimal.js";
import {
  KAKEIBO_CATEGORIES,
  KAKEIBO_CATEGORY_LABELS,
  KakeiboCategory,
} from "../../valueObjects/kakeiboCategory.js";
import { FixedExpenseEntity } from "../fixedExpense/index.js";
import { IncomeEntity } from "../income/index.js";
import { VariableExpenseEntity } from "../variableExpense/index.js";
import { validateNonNegativeAmount, validatePlanYear } from "./validators.js";

export type KakeiboBudgets = Record<KakeiboCategory, Decimal>;

export interface MonthlyPlanEntity {
  id: number | null;
  userId: number;
  month: CalendarMonth;
  targetSavings: Decimal;
  budgets: KakeiboBudgets;
  createdAt: Date | null;
  updatedAt: Date | null;
  incomes?: IncomeEntity[];
  fixedExpenses?: FixedExpenseEntity[];
  variableExpenses?: VariableExpenseEntity[];
}

export class MonthlyPlan implements MonthlyPlanEntity {
  id: number | null;
  userId: number;
  month: CalendarMonth;
  targetSavings: Decimal;
  budgets: KakeiboBudgets;
  createdAt: Date | null;
  updatedAt: Date | null;
  incomes?: IncomeEntity[];
  fixedExpenses?: FixedExpenseEntity[];
  variableExpenses?: VariableExpenseEntity[];

  constructor(data: MonthlyPlanEntity) {
    this.id = data.id;
    this.userId = data.userId;
    this.month = data.month;
    this.targetSavings = toDecimal(data.targetSavings);
    this.budgets = {
      NEEDS: toDecimal(data.budgets.NEEDS),
      WANTS: toDecimal(data.budgets.WANTS),
      CULTURE: toDecimal(data.budgets.CULTURE),
      UNEXPECTED: toDecimal(data.budgets.UNEXPECTED),
    };
    this.createdAt = data.createdAt;
    this.updatedAt = data.updatedAt;
    this.incomes = data.incomes;
    this.fixedExpenses = data.fixedExpenses;
    this.variableExpenses = data.variableExpenses;

    this.validate();
  }

  validate(): void {
    validatePlanYear(this.month.year);
    validateNonNegativeAmount(this.targetSavings, "Target savings");
    for (const category of KAKEIBO_CATEGORIES) {
      validateNonNegativeAmount(
        this.budgets[category],
        `${KAKEIBO_CATEGORY_LABELS[category]} budget`
      );
    }
  }

  containsDate(date: CalendarDate): boolean {
    return date.isInMonth(this.month);
  }

  assertContainsDate(date: CalendarDate): void {
    if (!this.containsDate(date)) {
      throw new DomainError(`Date must be within ${this.month}`);
    }
  }
}
