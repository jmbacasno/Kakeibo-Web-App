import { MonthlyReflection } from "../../../domain/entities/monthlyReflection/index.js";
import { Decimal } from "../../../domain/valueObjects/decimal.js";
import { ReflectionStatus } from "../../../domain/valueObjects/reflectionStatus.js";

export interface ReflectionFilterParams {
  planId?: string;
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
    userId: string,
    filters: ReflectionFilterParams
  ): Promise<MonthlyReflection[]>;
  findByIdAndUserId(id: string, userId: string): Promise<MonthlyReflection | null>;
  findByPlanId(monthlyPlanId: string): Promise<MonthlyReflection | null>;
  create(data: ReflectionWriteData & { monthlyPlanId: string }): Promise<MonthlyReflection>;
  update(id: string, data: ReflectionWriteData): Promise<MonthlyReflection>;
  delete(id: string): Promise<void>;
}
