import { FixedExpense } from "../../domain/entities/fixedExpense/index.js";
import { UnitOfWorkInterface } from "../ports/repositories/unitOfWorkInterface.js";
import { toDecimal } from "../../domain/valueObjects/decimal.js";
import {
  CreateFixedExpenseInputDTO,
  FixedExpenseDTO,
  ListFixedExpensesQueryDTO,
  UpdateFixedExpenseInputDTO,
} from "../dtos/fixedExpenseDTO.js";
import { NotFoundError } from "../errors.js";
import { assertPlanIsMutable } from "./planLockGuard.js";

export class FixedExpenseService {
  constructor(private readonly uow: UnitOfWorkInterface) {}

  async listFixedExpenses(userId: string, query: ListFixedExpensesQueryDTO): Promise<FixedExpenseDTO[]> {
    const plan = await this.uow.monthlyPlans.findByIdAndUserId(query.planId, userId);
    if (!plan) {
      throw new NotFoundError("Monthly plan not found.");
    }
    const fixedExpenses = await this.uow.fixedExpenses.findManyByPlanIdAndUserId(
      query.planId,
      userId
    );
    return fixedExpenses.map((f) => FixedExpenseDTO.fromEntity(f));
  }

  async getFixedExpenseById(userId: string, fixedExpenseId: string): Promise<FixedExpenseDTO> {
    const fixedExpense = await this.uow.fixedExpenses.findByIdAndUserId(fixedExpenseId, userId);
    if (!fixedExpense) {
      throw new NotFoundError("Fixed expense not found.");
    }
    return FixedExpenseDTO.fromEntity(fixedExpense);
  }

  async createFixedExpense(userId: string, input: CreateFixedExpenseInputDTO): Promise<FixedExpenseDTO> {
    const plan = await this.uow.monthlyPlans.findByIdAndUserId(input.monthlyPlanId, userId);
    if (!plan) {
      throw new NotFoundError("Monthly plan not found.");
    }
    await assertPlanIsMutable(this.uow, plan.id!);

    const entity = new FixedExpense({
      id: null,
      monthlyPlanId: plan.id!,
      title: input.title,
      amount: toDecimal(input.amount),
      createdAt: null,
      updatedAt: null,
    });

    const created = await this.uow.fixedExpenses.create({
      monthlyPlanId: entity.monthlyPlanId,
      title: entity.title,
      amount: entity.amount,
    });

    return FixedExpenseDTO.fromEntity(created);
  }

  async updateFixedExpense(
    userId: string,
    fixedExpenseId: string,
    input: UpdateFixedExpenseInputDTO
  ): Promise<FixedExpenseDTO> {
    const existing = await this.uow.fixedExpenses.findByIdAndUserId(fixedExpenseId, userId);
    if (!existing) {
      throw new NotFoundError("Fixed expense not found.");
    }
    await assertPlanIsMutable(this.uow, existing.monthlyPlanId);

    const merged = new FixedExpense({
      id: existing.id,
      monthlyPlanId: existing.monthlyPlanId,
      title: input.title ?? existing.title,
      amount: input.amount !== undefined ? toDecimal(input.amount) : existing.amount,
      createdAt: existing.createdAt,
      updatedAt: existing.updatedAt,
    });

    const updated = await this.uow.fixedExpenses.update(fixedExpenseId, {
      title: merged.title,
      amount: merged.amount,
    });

    return FixedExpenseDTO.fromEntity(updated);
  }

  async deleteFixedExpense(userId: string, fixedExpenseId: string): Promise<void> {
    const existing = await this.uow.fixedExpenses.findByIdAndUserId(fixedExpenseId, userId);
    if (!existing) {
      throw new NotFoundError("Fixed expense not found.");
    }
    await assertPlanIsMutable(this.uow, existing.monthlyPlanId);
    await this.uow.fixedExpenses.delete(fixedExpenseId);
  }
}
