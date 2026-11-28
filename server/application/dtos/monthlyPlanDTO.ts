import { MonthlyPlan } from "../../domain/entities/monthlyPlan/index.js";
import { toNumber } from "../../domain/valueObjects/decimal.js";
import { FixedExpenseDTO } from "./fixedExpenseDTO.js";
import { IncomeDTO } from "./incomeDTO.js";
import { ensurePersistedEntity } from "./persistedEntity.js";

export interface PlanIncomeItemInputDTO {
  id?: number;
  source: string;
  amount: number;
}

export interface PlanFixedExpenseItemInputDTO {
  id?: number;
  title: string;
  amount: number;
}

export interface CreatePlanInputDTO {
  month: number;
  year: number;
  savingsGoal: number;
  needsBudget: number;
  wantsBudget: number;
  cultureBudget: number;
  unexpectedBudget: number;
  incomes: PlanIncomeItemInputDTO[];
  fixedExpenses: PlanFixedExpenseItemInputDTO[];
}

export interface UpdatePlanInputDTO {
  savingsGoal?: number;
  needsBudget?: number;
  wantsBudget?: number;
  cultureBudget?: number;
  unexpectedBudget?: number;
  incomes?: PlanIncomeItemInputDTO[];
  fixedExpenses?: PlanFixedExpenseItemInputDTO[];
}

export interface CurrentPlanQueryDTO {
  month?: number;
  year?: number;
}

export class MonthlyPlanDTO {
  id!: number;
  userId!: number;
  month!: number;
  year!: number;
  savingsGoal!: number;
  needsBudget!: number;
  wantsBudget!: number;
  cultureBudget!: number;
  unexpectedBudget!: number;
  createdAt!: string;
  updatedAt!: string;
  incomes!: IncomeDTO[];
  fixedExpenses!: FixedExpenseDTO[];

  static fromEntity(plan: MonthlyPlan): MonthlyPlanDTO {
    const persisted = ensurePersistedEntity(plan, "MonthlyPlan");

    return {
      id: persisted.id,
      userId: persisted.userId,
      month: persisted.month.month,
      year: persisted.month.year,
      savingsGoal: toNumber(persisted.targetSavings),
      needsBudget: toNumber(persisted.budgets.NEEDS),
      wantsBudget: toNumber(persisted.budgets.WANTS),
      cultureBudget: toNumber(persisted.budgets.CULTURE),
      unexpectedBudget: toNumber(persisted.budgets.UNEXPECTED),
      createdAt: persisted.createdAt.toISOString(),
      updatedAt: persisted.updatedAt.toISOString(),
      incomes: (persisted.incomes || []).map((i) => IncomeDTO.fromEntity(i)),
      fixedExpenses: (persisted.fixedExpenses || []).map((f) => FixedExpenseDTO.fromEntity(f)),
    };
  }
}
