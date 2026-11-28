import { IncomeEntity } from "../../domain/entities/income/index.js";
import { toNumber } from "../../domain/valueObjects/decimal.js";
import { ensurePersistedEntity } from "./persistedEntity.js";

export interface CreateIncomeInputDTO {
  monthlyPlanId: number;
  source: string;
  amount: number;
}

export interface UpdateIncomeInputDTO {
  source?: string;
  amount?: number;
}

export interface ListIncomesQueryDTO {
  planId: number;
}

export class IncomeDTO {
  id!: number;
  monthlyPlanId!: number;
  source!: string;
  amount!: number;
  createdAt!: string;
  updatedAt!: string;

  static fromEntity(income: IncomeEntity): IncomeDTO {
    const persisted = ensurePersistedEntity(income, "Income");
    return {
      id: persisted.id,
      monthlyPlanId: persisted.monthlyPlanId,
      source: persisted.source,
      amount: toNumber(persisted.amount),
      createdAt: persisted.createdAt.toISOString(),
      updatedAt: persisted.updatedAt.toISOString(),
    };
  }
}
