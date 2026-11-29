import { FixedExpenseEntity } from "../../domain/entities/fixedExpense/index.js";
import { toNumber } from "../../domain/valueObjects/decimal.js";
import { ensurePersistedEntity } from "./persistedEntity.js";

export interface CreateFixedExpenseInputDTO {
  monthlyPlanId: string;
  title: string;
  amount: number;
}

export interface UpdateFixedExpenseInputDTO {
  title?: string;
  amount?: number;
}

export interface ListFixedExpensesQueryDTO {
  planId: string;
}

export class FixedExpenseDTO {
  id!: string;
  monthlyPlanId!: string;
  title!: string;
  amount!: number;
  createdAt!: string;
  updatedAt!: string;

  static fromEntity(fixedExpense: FixedExpenseEntity): FixedExpenseDTO {
    const persisted = ensurePersistedEntity(fixedExpense, "FixedExpense");
    return {
      id: persisted.id,
      monthlyPlanId: persisted.monthlyPlanId,
      title: persisted.title,
      amount: toNumber(persisted.amount),
      createdAt: persisted.createdAt.toISOString(),
      updatedAt: persisted.updatedAt.toISOString(),
    };
  }
}
