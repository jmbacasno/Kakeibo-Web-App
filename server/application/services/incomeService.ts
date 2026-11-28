import { Income } from "../../domain/entities/income/index.js";
import { UnitOfWorkInterface } from "../ports/repositories/unitOfWorkInterface.js";
import { toDecimal } from "../../domain/valueObjects/decimal.js";
import {
  CreateIncomeInputDTO,
  IncomeDTO,
  ListIncomesQueryDTO,
  UpdateIncomeInputDTO,
} from "../dtos/incomeDTO.js";
import { NotFoundError } from "../errors.js";
import { assertPlanIsMutable } from "./planLockGuard.js";

export class IncomeService {
  constructor(private readonly uow: UnitOfWorkInterface) {}

  async listIncomes(userId: number, query: ListIncomesQueryDTO): Promise<IncomeDTO[]> {
    const plan = await this.uow.monthlyPlans.findByIdAndUserId(query.planId, userId);
    if (!plan) {
      throw new NotFoundError("Monthly plan not found.");
    }
    const incomes = await this.uow.incomes.findManyByPlanIdAndUserId(query.planId, userId);
    return incomes.map((i) => IncomeDTO.fromEntity(i));
  }

  async getIncomeById(userId: number, incomeId: number): Promise<IncomeDTO> {
    const income = await this.uow.incomes.findByIdAndUserId(incomeId, userId);
    if (!income) {
      throw new NotFoundError("Income entry not found.");
    }
    return IncomeDTO.fromEntity(income);
  }

  async createIncome(userId: number, input: CreateIncomeInputDTO): Promise<IncomeDTO> {
    const plan = await this.uow.monthlyPlans.findByIdAndUserId(input.monthlyPlanId, userId);
    if (!plan) {
      throw new NotFoundError("Monthly plan not found.");
    }
    await assertPlanIsMutable(this.uow, plan.id!);

    const entity = new Income({
      id: null,
      monthlyPlanId: plan.id!,
      source: input.source,
      amount: toDecimal(input.amount),
      createdAt: null,
      updatedAt: null,
    });

    const created = await this.uow.incomes.create({
      monthlyPlanId: entity.monthlyPlanId,
      source: entity.source,
      amount: entity.amount,
    });

    return IncomeDTO.fromEntity(created);
  }

  async updateIncome(userId: number, incomeId: number, input: UpdateIncomeInputDTO): Promise<IncomeDTO> {
    const existing = await this.uow.incomes.findByIdAndUserId(incomeId, userId);
    if (!existing) {
      throw new NotFoundError("Income entry not found.");
    }
    await assertPlanIsMutable(this.uow, existing.monthlyPlanId);

    const merged = new Income({
      id: existing.id,
      monthlyPlanId: existing.monthlyPlanId,
      source: input.source ?? existing.source,
      amount: input.amount !== undefined ? toDecimal(input.amount) : existing.amount,
      createdAt: existing.createdAt,
      updatedAt: existing.updatedAt,
    });

    const updated = await this.uow.incomes.update(incomeId, {
      source: merged.source,
      amount: merged.amount,
    });

    return IncomeDTO.fromEntity(updated);
  }

  async deleteIncome(userId: number, incomeId: number): Promise<void> {
    const existing = await this.uow.incomes.findByIdAndUserId(incomeId, userId);
    if (!existing) {
      throw new NotFoundError("Income entry not found.");
    }
    await assertPlanIsMutable(this.uow, existing.monthlyPlanId);
    await this.uow.incomes.delete(incomeId);
  }
}
