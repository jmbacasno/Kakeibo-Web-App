import { VariableExpenseEntity } from "../../domain/entities/variableExpense/index.js";
import { toNumber } from "../../domain/valueObjects/decimal.js";
import {
  KAKEIBO_CATEGORY_LABELS,
  KakeiboCategory,
} from "../../domain/valueObjects/kakeiboCategory.js";
import { ensurePersistedEntity } from "./persistedEntity.js";

export interface CreateVariableExpenseInputDTO {
  monthlyPlanId: number;
  title: string;
  amount: number;
  category: KakeiboCategory;
  date: string;
  notes?: string | null;
}

export interface UpdateVariableExpenseInputDTO {
  monthlyPlanId?: number;
  title?: string;
  amount?: number;
  category?: KakeiboCategory;
  date?: string;
  notes?: string | null;
}

export interface ListVariableExpensesQueryDTO {
  planId?: number;
  category?: KakeiboCategory;
  startDate?: string;
  endDate?: string;
  search?: string;
  sortBy: "date" | "title" | "amount";
  sortOrder: "asc" | "desc";
  page: number;
  limit: number;
}

export class VariableExpenseDTO {
  id!: number;
  monthlyPlanId!: number;
  title!: string;
  amount!: number;
  category!: KakeiboCategory;
  categoryLabel!: string;
  date!: string;
  notes!: string | null;
  createdAt!: string;
  updatedAt!: string;

  static fromEntity(expense: VariableExpenseEntity): VariableExpenseDTO {
    const persisted = ensurePersistedEntity(expense, "VariableExpense");
    return {
      id: persisted.id,
      monthlyPlanId: persisted.monthlyPlanId,
      title: persisted.title,
      amount: toNumber(persisted.amount),
      category: persisted.category,
      categoryLabel: KAKEIBO_CATEGORY_LABELS[persisted.category],
      date: persisted.date.toISODate(),
      notes: persisted.notes ?? null,
      createdAt: persisted.createdAt.toISOString(),
      updatedAt: persisted.updatedAt.toISOString(),
    };
  }
}
