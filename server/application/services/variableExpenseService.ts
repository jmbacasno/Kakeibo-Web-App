import { VariableExpense } from "../../domain/entities/variableExpense/index.js";
import { UnitOfWorkInterface } from "../ports/repositories/unitOfWorkInterface.js";
import { CalendarDate } from "../../domain/valueObjects/calendarDate.js";
import { toDecimal } from "../../domain/valueObjects/decimal.js";
import {
  CreateVariableExpenseInputDTO,
  ListVariableExpensesQueryDTO,
  UpdateVariableExpenseInputDTO,
  VariableExpenseDTO,
} from "../dtos/variableExpenseDTO.js";
import { NotFoundError } from "../errors.js";
import { assertPlanIsMutable } from "./planLockGuard.js";

import {
  VariableExpenseSummary,
} from "../ports/repositories/variableExpenseRepositoryInterface.js";

export interface PaginatedVariableExpensesDTO {
  expenses: VariableExpenseDTO[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  summary: VariableExpenseSummary;
}

export class VariableExpenseService {
  constructor(private readonly uow: UnitOfWorkInterface) {}

  async listVariableExpenses(
    userId: string,
    query: ListVariableExpensesQueryDTO
  ): Promise<PaginatedVariableExpensesDTO> {
    const { variableExpenses, total, summary } =
      await this.uow.variableExpenses.findManyByUserId(userId, {
        planId: query.planId,
        category: query.category,
        startDate: query.startDate ? CalendarDate.fromString(query.startDate) : undefined,
        endDate: query.endDate ? CalendarDate.fromString(query.endDate) : undefined,
        search: query.search,
        sortBy: query.sortBy,
        sortOrder: query.sortOrder,
        page: query.page,
        limit: query.limit,
      });

    return {
      expenses: variableExpenses.map((e) => VariableExpenseDTO.fromEntity(e)),
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / query.limit)),
      },
      summary,
    };
  }

  async getVariableExpenseById(
    userId: string,
    variableExpenseId: string
  ): Promise<VariableExpenseDTO> {
    const variableExpense = await this.uow.variableExpenses.findByIdAndUserId(
      variableExpenseId,
      userId
    );
    if (!variableExpense) {
      throw new NotFoundError("Variable expense not found.");
    }
    return VariableExpenseDTO.fromEntity(variableExpense);
  }

  async createVariableExpense(
    userId: string,
    input: CreateVariableExpenseInputDTO
  ): Promise<VariableExpenseDTO> {
    const plan = await this.uow.monthlyPlans.findByIdAndUserId(input.monthlyPlanId, userId);
    if (!plan) {
      throw new NotFoundError("Monthly plan not found.");
    }
    await assertPlanIsMutable(this.uow, plan.id!);

    const expenseDate = CalendarDate.fromString(input.date);
    plan.assertContainsDate(expenseDate);

    const entity = new VariableExpense({
      id: null,
      monthlyPlanId: plan.id!,
      title: input.title,
      amount: toDecimal(input.amount),
      category: input.category,
      date: expenseDate,
      notes: input.notes ?? null,
      createdAt: null,
      updatedAt: null,
    });

    const created = await this.uow.variableExpenses.create({
      monthlyPlanId: entity.monthlyPlanId,
      title: entity.title,
      amount: entity.amount,
      category: entity.category,
      date: entity.date,
      notes: entity.notes,
    });

    return VariableExpenseDTO.fromEntity(created);
  }

  async updateVariableExpense(
    userId: string,
    variableExpenseId: string,
    input: UpdateVariableExpenseInputDTO
  ): Promise<VariableExpenseDTO> {
    const existing = await this.uow.variableExpenses.findByIdAndUserId(variableExpenseId, userId);
    if (!existing) {
      throw new NotFoundError("Variable expense not found.");
    }
    await assertPlanIsMutable(this.uow, existing.monthlyPlanId);

    const targetPlanId = input.monthlyPlanId ?? existing.monthlyPlanId;
    const plan = await this.uow.monthlyPlans.findByIdAndUserId(targetPlanId, userId);
    if (!plan) {
      throw new NotFoundError("Monthly plan not found.");
    }
    if (targetPlanId !== existing.monthlyPlanId) {
      await assertPlanIsMutable(this.uow, targetPlanId);
    }

    const targetDate = input.date !== undefined ? CalendarDate.fromString(input.date) : existing.date;
    plan.assertContainsDate(targetDate);

    const merged = new VariableExpense({
      id: existing.id,
      monthlyPlanId: targetPlanId,
      title: input.title ?? existing.title,
      amount: input.amount !== undefined ? toDecimal(input.amount) : existing.amount,
      category: input.category ?? existing.category,
      date: targetDate,
      notes: input.notes !== undefined ? input.notes : existing.notes,
      createdAt: existing.createdAt,
      updatedAt: existing.updatedAt,
    });

    const updated = await this.uow.variableExpenses.update(variableExpenseId, {
      monthlyPlanId: merged.monthlyPlanId,
      title: merged.title,
      amount: merged.amount,
      category: merged.category,
      date: merged.date,
      notes: merged.notes,
    });

    return VariableExpenseDTO.fromEntity(updated);
  }

  async deleteVariableExpense(userId: string, variableExpenseId: string): Promise<void> {
    const existing = await this.uow.variableExpenses.findByIdAndUserId(variableExpenseId, userId);
    if (!existing) {
      throw new NotFoundError("Variable expense not found.");
    }
    await assertPlanIsMutable(this.uow, existing.monthlyPlanId);
    await this.uow.variableExpenses.delete(variableExpenseId);
  }
}
