import { MonthlyReflection } from "../../../domain/entities/monthlyReflection/index.js";
import { Decimal } from "../../../domain/valueObjects/decimal.js";
import { ReflectionStatus } from "../../../domain/valueObjects/reflectionStatus.js";

export interface ReflectionFilterParams {
  planId?: number;
  month?: number;
  year?: number;
}

export interface ReflectionWriteData {
  status: ReflectionStatus;
  completedAt: Date | null;
  incomeNote: string | null;
  savingsNote: string | null;
  spendingNote: string | null;
  improvementNote: string | null;
  totalIncome: Decimal | null;
  totalFixedExpenses: Decimal | null;
  needsSpent: Decimal | null;
  wantsSpent: Decimal | null;
  cultureSpent: Decimal | null;
  unexpectedSpent: Decimal | null;
  actualSavings: Decimal | null;
}

export interface MonthlyReflectionRepositoryInterface {
  findManyByUserId(
    userId: number,
    filters: ReflectionFilterParams
  ): Promise<MonthlyReflection[]>;
  findByIdAndUserId(id: number, userId: number): Promise<MonthlyReflection | null>;
  findByPlanId(monthlyPlanId: number): Promise<MonthlyReflection | null>;
  create(data: ReflectionWriteData & { monthlyPlanId: number }): Promise<MonthlyReflection>;
  update(id: number, data: ReflectionWriteData): Promise<MonthlyReflection>;
  delete(id: number): Promise<void>;
}
