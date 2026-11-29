import { FixedExpense } from "../../domain/entities/fixedExpense/index.js";
import { Income } from "../../domain/entities/income/index.js";
import { MonthlyPlan } from "../../domain/entities/monthlyPlan/index.js";
import { UnitOfWorkInterface } from "../ports/repositories/unitOfWorkInterface.js";
import {
  FinancialCalculator,
  PlanSummaryResult,
} from "../../domain/services/financialCalculator.js";
import { CalendarMonth } from "../../domain/valueObjects/calendarMonth.js";
import { toDecimal } from "../../domain/valueObjects/decimal.js";
import {
  CreatePlanInputDTO,
  CurrentPlanQueryDTO,
  MonthlyPlanDTO,
  UpdatePlanInputDTO,
} from "../dtos/monthlyPlanDTO.js";
import { ConflictError, NotFoundError } from "../errors.js";
import { assertPlanIsMutable } from "./planLockGuard.js";

export class MonthlyPlanService {
  constructor(private readonly uow: UnitOfWorkInterface) {}

  async listPlans(userId: string): Promise<MonthlyPlanDTO[]> {
    const plans = await this.uow.monthlyPlans.findAllByUserId(userId);
    return plans.map((p) => MonthlyPlanDTO.fromEntity(p));
  }

  async getCurrentPlan(userId: string, query: CurrentPlanQueryDTO): Promise<MonthlyPlanDTO | null> {
    const now = new Date();
    const period = CalendarMonth.fromParts(
      query.year ?? now.getFullYear(),
      query.month ?? now.getMonth() + 1
    );

    const plan = await this.uow.monthlyPlans.findByPeriodAndUserId(period, userId);
    return plan ? MonthlyPlanDTO.fromEntity(plan) : null;
  }

  async getPlanById(userId: string, planId: string): Promise<MonthlyPlanDTO> {
    const plan = await this.uow.monthlyPlans.findByIdAndUserId(planId, userId);
    if (!plan) {
      throw new NotFoundError("Monthly plan not found.");
    }
    return MonthlyPlanDTO.fromEntity(plan);
  }

  async getPlanSummary(userId: string, planId: string): Promise<PlanSummaryResult> {
    const plan = await this.uow.monthlyPlans.findByIdAndUserId(planId, userId);
    if (!plan) {
      throw new NotFoundError("Monthly plan not found.");
    }
    const expenses = await this.uow.variableExpenses.findAllByPlanIdAndUserId(planId, userId);
    return new FinancialCalculator(plan, expenses).getSummary();
  }

  async createPlan(userId: string, input: CreatePlanInputDTO): Promise<MonthlyPlanDTO> {
    const period = CalendarMonth.fromParts(input.year, input.month);

    const existing = await this.uow.monthlyPlans.findByPeriodAndUserId(period, userId);
    if (existing) {
      throw new ConflictError(
        `A monthly plan already exists for ${input.month}/${input.year}. Please load and edit it instead.`
      );
    }

    const planEntity = new MonthlyPlan({
      id: null,
      userId,
      month: period,
      targetSavings: toDecimal(input.savingsGoal),
      budgets: {
        NEEDS: toDecimal(input.needsBudget),
        WANTS: toDecimal(input.wantsBudget),
        CULTURE: toDecimal(input.cultureBudget),
        UNEXPECTED: toDecimal(input.unexpectedBudget),
      },
      createdAt: null,
      updatedAt: null,
    });

    const savedPlan = await this.uow.runInTransaction(async (txUow) => {
      const created = await txUow.monthlyPlans.create({
        userId: planEntity.userId,
        month: planEntity.month,
        targetSavings: planEntity.targetSavings,
        budgets: planEntity.budgets,
      });

      for (const inc of input.incomes) {
        const incomeEntity = new Income({
          id: null,
          monthlyPlanId: created.id!,
          source: inc.source,
          amount: toDecimal(inc.amount),
          createdAt: null,
          updatedAt: null,
        });
        await txUow.incomes.create({
          monthlyPlanId: incomeEntity.monthlyPlanId,
          source: incomeEntity.source,
          amount: incomeEntity.amount,
        });
      }

      for (const fe of input.fixedExpenses) {
        const fixedExpenseEntity = new FixedExpense({
          id: null,
          monthlyPlanId: created.id!,
          title: fe.title,
          amount: toDecimal(fe.amount),
          createdAt: null,
          updatedAt: null,
        });
        await txUow.fixedExpenses.create({
          monthlyPlanId: fixedExpenseEntity.monthlyPlanId,
          title: fixedExpenseEntity.title,
          amount: fixedExpenseEntity.amount,
        });
      }

      const fullPlan = await txUow.monthlyPlans.findByIdAndUserId(created.id!, userId);
      if (!fullPlan) {
        throw new NotFoundError("Monthly plan not found after creation.");
      }
      return fullPlan;
    });

    return MonthlyPlanDTO.fromEntity(savedPlan);
  }

  async updatePlan(userId: string, planId: string, input: UpdatePlanInputDTO): Promise<MonthlyPlanDTO> {
    const updatedPlan = await this.uow.runInTransaction(async (txUow) => {
      const existing = await txUow.monthlyPlans.findByIdAndUserId(planId, userId);
      if (!existing) {
        throw new NotFoundError("Monthly plan not found.");
      }

      await assertPlanIsMutable(txUow, planId);

      if (
        input.savingsGoal !== undefined ||
        input.needsBudget !== undefined ||
        input.wantsBudget !== undefined ||
        input.cultureBudget !== undefined ||
        input.unexpectedBudget !== undefined ||
        input.incomes !== undefined ||
        input.fixedExpenses !== undefined
      ) {
        const merged = new MonthlyPlan({
          id: existing.id,
          userId: existing.userId,
          month: existing.month,
          targetSavings:
            input.savingsGoal !== undefined
              ? toDecimal(input.savingsGoal)
              : existing.targetSavings,
          budgets: {
            NEEDS:
              input.needsBudget !== undefined
                ? toDecimal(input.needsBudget)
                : existing.budgets.NEEDS,
            WANTS:
              input.wantsBudget !== undefined
                ? toDecimal(input.wantsBudget)
                : existing.budgets.WANTS,
            CULTURE:
              input.cultureBudget !== undefined
                ? toDecimal(input.cultureBudget)
                : existing.budgets.CULTURE,
            UNEXPECTED:
              input.unexpectedBudget !== undefined
                ? toDecimal(input.unexpectedBudget)
                : existing.budgets.UNEXPECTED,
          },
          createdAt: existing.createdAt,
          updatedAt: existing.updatedAt,
        });

        await txUow.monthlyPlans.update(planId, {
          targetSavings: merged.targetSavings,
          budgets: merged.budgets,
        });
      }

      if (input.incomes !== undefined) {
        const existingIncomeIds = new Set(
          (existing.incomes || []).map((inc) => inc.id).filter((id): id is string => id !== null)
        );
        const keptIncomeIds = new Set<string>();

        for (const inc of input.incomes) {
          const incomeEntity = new Income({
            id: inc.id && existingIncomeIds.has(inc.id) ? inc.id : null,
            monthlyPlanId: planId,
            source: inc.source,
            amount: toDecimal(inc.amount),
            createdAt: null,
            updatedAt: null,
          });

          if (incomeEntity.id !== null) {
            keptIncomeIds.add(incomeEntity.id);
            await txUow.incomes.update(incomeEntity.id, {
              source: incomeEntity.source,
              amount: incomeEntity.amount,
            });
          } else {
            await txUow.incomes.create({
              monthlyPlanId: planId,
              source: incomeEntity.source,
              amount: incomeEntity.amount,
            });
          }
        }

        for (const existingId of existingIncomeIds) {
          if (!keptIncomeIds.has(existingId)) {
            await txUow.incomes.delete(existingId);
          }
        }
      }

      if (input.fixedExpenses !== undefined) {
        const existingFixedIds = new Set(
          (existing.fixedExpenses || [])
            .map((fe) => fe.id)
            .filter((id): id is string => id !== null)
        );
        const keptFixedIds = new Set<string>();

        for (const fe of input.fixedExpenses) {
          const fixedExpenseEntity = new FixedExpense({
            id: fe.id && existingFixedIds.has(fe.id) ? fe.id : null,
            monthlyPlanId: planId,
            title: fe.title,
            amount: toDecimal(fe.amount),
            createdAt: null,
            updatedAt: null,
          });

          if (fixedExpenseEntity.id !== null) {
            keptFixedIds.add(fixedExpenseEntity.id);
            await txUow.fixedExpenses.update(fixedExpenseEntity.id, {
              title: fixedExpenseEntity.title,
              amount: fixedExpenseEntity.amount,
            });
          } else {
            await txUow.fixedExpenses.create({
              monthlyPlanId: planId,
              title: fixedExpenseEntity.title,
              amount: fixedExpenseEntity.amount,
            });
          }
        }

        for (const existingId of existingFixedIds) {
          if (!keptFixedIds.has(existingId)) {
            await txUow.fixedExpenses.delete(existingId);
          }
        }
      }

      const fullPlan = await txUow.monthlyPlans.findByIdAndUserId(planId, userId);
      if (!fullPlan) {
        throw new NotFoundError("Monthly plan not found.");
      }
      return fullPlan;
    });

    return MonthlyPlanDTO.fromEntity(updatedPlan);
  }
}
