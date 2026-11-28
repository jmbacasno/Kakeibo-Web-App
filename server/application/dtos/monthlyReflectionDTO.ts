import { MonthlyReflectionEntity } from "../../domain/entities/monthlyReflection/index.js";
import { Decimal, toNumber } from "../../domain/valueObjects/decimal.js";
import { ReflectionStatus } from "../../domain/valueObjects/reflectionStatus.js";
import { ensurePersistedEntity } from "./persistedEntity.js";

export interface CreateReflectionInputDTO {
  monthlyPlanId: number;
  status?: ReflectionStatus;
  incomeNote?: string | null;
  savingsNote?: string | null;
  spendingNote?: string | null;
  improvementNote?: string | null;
}

export interface UpdateReflectionInputDTO {
  status?: ReflectionStatus;
  incomeNote?: string | null;
  savingsNote?: string | null;
  spendingNote?: string | null;
  improvementNote?: string | null;
}

export interface ListReflectionsQueryDTO {
  planId?: number;
  month?: number;
  year?: number;
}

function toNullableNumber(val: Decimal | null): number | null {
  return val === null ? null : toNumber(val);
}

export class MonthlyReflectionDTO {
  id!: number;
  monthlyPlanId!: number;
  status!: ReflectionStatus;
  completedAt!: string | null;
  incomeNote!: string | null;
  savingsNote!: string | null;
  spendingNote!: string | null;
  improvementNote!: string | null;
  totalIncome!: number | null;
  totalFixedExpenses!: number | null;
  needsSpent!: number | null;
  wantsSpent!: number | null;
  cultureSpent!: number | null;
  unexpectedSpent!: number | null;
  actualSavings!: number | null;
  createdAt!: string;
  updatedAt!: string;
  month!: number | null;
  year!: number | null;

  static fromEntity(reflection: MonthlyReflectionEntity): MonthlyReflectionDTO {
    const persisted = ensurePersistedEntity(reflection, "MonthlyReflection");
    return {
      id: persisted.id,
      monthlyPlanId: persisted.monthlyPlanId,
      status: persisted.status,
      completedAt: persisted.completedAt ? persisted.completedAt.toISOString() : null,
      incomeNote: persisted.incomeNote,
      savingsNote: persisted.savingsNote,
      spendingNote: persisted.spendingNote,
      improvementNote: persisted.improvementNote,
      totalIncome: toNullableNumber(persisted.totalIncome),
      totalFixedExpenses: toNullableNumber(persisted.totalFixedExpenses),
      needsSpent: toNullableNumber(persisted.needsSpent),
      wantsSpent: toNullableNumber(persisted.wantsSpent),
      cultureSpent: toNullableNumber(persisted.cultureSpent),
      unexpectedSpent: toNullableNumber(persisted.unexpectedSpent),
      actualSavings: toNullableNumber(persisted.actualSavings),
      createdAt: persisted.createdAt.toISOString(),
      updatedAt: persisted.updatedAt.toISOString(),
      month: persisted.month ? persisted.month.month : null,
      year: persisted.month ? persisted.month.year : null,
    };
  }
}
