import { VariableExpenseEntity } from "../../domain/entities/variableExpense/index.js";
import { MonthlyPlan } from "../../domain/entities/monthlyPlan/index.js";
import { MonthlyReflection } from "../../domain/entities/monthlyReflection/index.js";
import { UnitOfWorkInterface } from "../ports/repositories/unitOfWorkInterface.js";
import { FinancialCalculator } from "../../domain/services/financialCalculator.js";
import { toDecimal } from "../../domain/valueObjects/decimal.js";
import { KakeiboCategory } from "../../domain/valueObjects/kakeiboCategory.js";
import { ReflectionStatus } from "../../domain/valueObjects/reflectionStatus.js";
import {
  CreateReflectionInputDTO,
  ListReflectionsQueryDTO,
  MonthlyReflectionDTO,
  UpdateReflectionInputDTO,
} from "../dtos/monthlyReflectionDTO.js";
import { ConflictError, NotFoundError } from "../errors.js";

function buildSnapshotForStatus(
  status: ReflectionStatus,
  plan: MonthlyPlan,
  expenses: VariableExpenseEntity[],
  existingCompletedAt: Date | null
) {
  if (status === "DRAFT") {
    return {
      completedAt: null,
      totalIncome: null,
      totalFixedExpenses: null,
      needsSpent: null,
      wantsSpent: null,
      cultureSpent: null,
      unexpectedSpent: null,
      actualSavings: null,
    };
  }

  const calculator = new FinancialCalculator(plan, expenses);
  const breakdown = calculator.getCategoryBreakdown();
  const spentByCategory = Object.fromEntries(
    breakdown.map((item) => [item.category, item.spentAmount])
  ) as Record<KakeiboCategory, number>;

  return {
    completedAt: existingCompletedAt ?? new Date(),
    totalIncome: toDecimal(calculator.getTotalIncome()),
    totalFixedExpenses: toDecimal(calculator.getTotalFixedExpenses()),
    needsSpent: toDecimal(spentByCategory.NEEDS ?? 0),
    wantsSpent: toDecimal(spentByCategory.WANTS ?? 0),
    cultureSpent: toDecimal(spentByCategory.CULTURE ?? 0),
    unexpectedSpent: toDecimal(spentByCategory.UNEXPECTED ?? 0),
    actualSavings: toDecimal(calculator.getActualSavingsAmount()),
  };
}

export class MonthlyReflectionService {
  constructor(private readonly uow: UnitOfWorkInterface) {}

  async listReflections(userId: string, query: ListReflectionsQueryDTO): Promise<MonthlyReflectionDTO[]> {
    const reflections = await this.uow.monthlyReflections.findManyByUserId(userId, {
      planId: query.planId,
      month: query.month,
      year: query.year,
    });
    return reflections.map((r) => MonthlyReflectionDTO.fromEntity(r));
  }

  async getReflectionById(userId: string, reflectionId: string): Promise<MonthlyReflectionDTO> {
    const reflection = await this.uow.monthlyReflections.findByIdAndUserId(reflectionId, userId);
    if (!reflection) {
      throw new NotFoundError("Monthly reflection not found.");
    }
    return MonthlyReflectionDTO.fromEntity(reflection);
  }

  async createReflection(
    userId: string,
    input: CreateReflectionInputDTO
  ): Promise<MonthlyReflectionDTO> {
    const plan = await this.uow.monthlyPlans.findByIdAndUserId(input.monthlyPlanId, userId);
    if (!plan) {
      throw new NotFoundError("Monthly plan not found.");
    }

    const existing = await this.uow.monthlyReflections.findByPlanId(plan.id!);
    if (existing) {
      throw new ConflictError(
        "A reflection already exists for this monthly plan. Please edit the existing reflection instead."
      );
    }

    const targetStatus: ReflectionStatus = input.status ?? "DRAFT";
    const expenses =
      targetStatus === "COMPLETED"
        ? await this.uow.variableExpenses.findAllByPlanIdAndUserId(plan.id!, userId)
        : [];
    const snapshot = buildSnapshotForStatus(targetStatus, plan, expenses, null);

    const entity = new MonthlyReflection({
      id: null,
      monthlyPlanId: plan.id!,
      status: targetStatus,
      completedAt: snapshot.completedAt,
      incomeNote: input.incomeNote ?? null,
      savingsNote: input.savingsNote ?? null,
      spendingNote: input.spendingNote ?? null,
      improvementNote: input.improvementNote ?? null,
      totalIncome: snapshot.totalIncome,
      totalFixedExpenses: snapshot.totalFixedExpenses,
      needsSpent: snapshot.needsSpent,
      wantsSpent: snapshot.wantsSpent,
      cultureSpent: snapshot.cultureSpent,
      unexpectedSpent: snapshot.unexpectedSpent,
      actualSavings: snapshot.actualSavings,
      createdAt: null,
      updatedAt: null,
    });

    const created = await this.uow.monthlyReflections.create({
      monthlyPlanId: entity.monthlyPlanId,
      status: entity.status,
      completedAt: entity.completedAt,
      incomeNote: entity.incomeNote,
      savingsNote: entity.savingsNote,
      spendingNote: entity.spendingNote,
      improvementNote: entity.improvementNote,
      totalIncome: entity.totalIncome,
      totalFixedExpenses: entity.totalFixedExpenses,
      needsSpent: entity.needsSpent,
      wantsSpent: entity.wantsSpent,
      cultureSpent: entity.cultureSpent,
      unexpectedSpent: entity.unexpectedSpent,
      actualSavings: entity.actualSavings,
    });

    return MonthlyReflectionDTO.fromEntity(created);
  }

  async updateReflection(
    userId: string,
    reflectionId: string,
    input: UpdateReflectionInputDTO
  ): Promise<MonthlyReflectionDTO> {
    const existing = await this.uow.monthlyReflections.findByIdAndUserId(reflectionId, userId);
    if (!existing) {
      throw new NotFoundError("Monthly reflection not found.");
    }

    const plan = await this.uow.monthlyPlans.findByIdAndUserId(existing.monthlyPlanId, userId);
    if (!plan) {
      throw new NotFoundError("Monthly plan not found.");
    }

    const targetStatus: ReflectionStatus = input.status ?? existing.status;
    const expenses =
      targetStatus === "COMPLETED"
        ? await this.uow.variableExpenses.findAllByPlanIdAndUserId(plan.id!, userId)
        : [];
    const snapshot = buildSnapshotForStatus(
      targetStatus,
      plan,
      expenses,
      targetStatus === "COMPLETED" ? existing.completedAt : null
    );

    const entity = new MonthlyReflection({
      id: existing.id,
      monthlyPlanId: existing.monthlyPlanId,
      status: targetStatus,
      completedAt: snapshot.completedAt,
      incomeNote:
        input.incomeNote !== undefined ? input.incomeNote : existing.incomeNote,
      savingsNote:
        input.savingsNote !== undefined ? input.savingsNote : existing.savingsNote,
      spendingNote:
        input.spendingNote !== undefined ? input.spendingNote : existing.spendingNote,
      improvementNote:
        input.improvementNote !== undefined ? input.improvementNote : existing.improvementNote,
      totalIncome: snapshot.totalIncome,
      totalFixedExpenses: snapshot.totalFixedExpenses,
      needsSpent: snapshot.needsSpent,
      wantsSpent: snapshot.wantsSpent,
      cultureSpent: snapshot.cultureSpent,
      unexpectedSpent: snapshot.unexpectedSpent,
      actualSavings: snapshot.actualSavings,
      createdAt: existing.createdAt,
      updatedAt: existing.updatedAt,
      month: existing.month,
    });

    const updated = await this.uow.monthlyReflections.update(reflectionId, {
      status: entity.status,
      completedAt: entity.completedAt,
      incomeNote: entity.incomeNote,
      savingsNote: entity.savingsNote,
      spendingNote: entity.spendingNote,
      improvementNote: entity.improvementNote,
      totalIncome: entity.totalIncome,
      totalFixedExpenses: entity.totalFixedExpenses,
      needsSpent: entity.needsSpent,
      wantsSpent: entity.wantsSpent,
      cultureSpent: entity.cultureSpent,
      unexpectedSpent: entity.unexpectedSpent,
      actualSavings: entity.actualSavings,
    });

    return MonthlyReflectionDTO.fromEntity(updated);
  }

  async deleteReflection(userId: string, reflectionId: string): Promise<void> {
    const existing = await this.uow.monthlyReflections.findByIdAndUserId(reflectionId, userId);
    if (!existing) {
      throw new NotFoundError("Monthly reflection not found.");
    }
    await this.uow.monthlyReflections.delete(reflectionId);
  }
}
