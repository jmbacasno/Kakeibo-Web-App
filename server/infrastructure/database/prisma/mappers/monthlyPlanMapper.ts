import {
  FixedExpense as PrismaFixedExpense,
  Income as PrismaIncome,
  MonthlyPlan as PrismaMonthlyPlan,
  VariableExpense as PrismaVariableExpense,
} from "@prisma/client";
import { MonthlyPlan } from "../../../../domain/entities/monthlyPlan/index.js";
import { CalendarMonth } from "../../../../domain/valueObjects/calendarMonth.js";
import { toDecimal } from "../../../../domain/valueObjects/decimal.js";
import { FixedExpenseMapper } from "./fixedExpenseMapper.js";
import { IncomeMapper } from "./incomeMapper.js";
import { VariableExpenseMapper } from "./variableExpenseMapper.js";

export type PrismaMonthlyPlanWithRelations = PrismaMonthlyPlan & {
  incomes?: PrismaIncome[];
  fixedExpenses?: PrismaFixedExpense[];
  variableExpenses?: PrismaVariableExpense[];
};

export class MonthlyPlanMapper {
  static toEntity(raw: PrismaMonthlyPlanWithRelations): MonthlyPlan {
    return new MonthlyPlan({
      id: raw.id,
      userId: raw.userId,
      month: CalendarMonth.fromParts(raw.year, raw.month),
      targetSavings: toDecimal(raw.targetSavings),
      budgets: {
        NEEDS: toDecimal(raw.needsBudget),
        WANTS: toDecimal(raw.wantsBudget),
        CULTURE: toDecimal(raw.cultureBudget),
        UNEXPECTED: toDecimal(raw.unexpectedBudget),
      },
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
      incomes: raw.incomes ? raw.incomes.map(IncomeMapper.toEntity) : [],
      fixedExpenses: raw.fixedExpenses
        ? raw.fixedExpenses.map(FixedExpenseMapper.toEntity)
        : [],
      variableExpenses: raw.variableExpenses
        ? raw.variableExpenses.map(VariableExpenseMapper.toEntity)
        : [],
    });
  }
}
