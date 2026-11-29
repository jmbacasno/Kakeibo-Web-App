import { Prisma, PrismaClient } from "@prisma/client";
import { FixedExpenseEntity } from "../../../../domain/entities/fixedExpense/index.js";
import { FixedExpenseRepositoryInterface } from "../../../../application/ports/repositories/fixedExpenseRepositoryInterface.js";
import { Decimal } from "../../../../domain/valueObjects/decimal.js";
import { prisma } from "../client.js";
import { FixedExpenseMapper } from "../mappers/fixedExpenseMapper.js";

type DbClient = PrismaClient | Prisma.TransactionClient;

export class FixedExpenseRepository implements FixedExpenseRepositoryInterface {
  constructor(private readonly client: DbClient = prisma) {}

  async findManyByPlanIdAndUserId(planId: string, userId: string): Promise<FixedExpenseEntity[]> {
    const rows = await this.client.fixedExpense.findMany({
      where: {
        monthlyPlanId: planId,
        monthlyPlan: { userId },
      },
      orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    });
    return rows.map(FixedExpenseMapper.toEntity);
  }

  async findByIdAndUserId(id: string, userId: string): Promise<FixedExpenseEntity | null> {
    const row = await this.client.fixedExpense.findFirst({
      where: {
        id,
        monthlyPlan: { userId },
      },
    });
    return row ? FixedExpenseMapper.toEntity(row) : null;
  }

  async create(data: {
    monthlyPlanId: string;
    title: string;
    amount: Decimal;
  }): Promise<FixedExpenseEntity> {
    const created = await this.client.fixedExpense.create({
      data: {
        monthlyPlanId: data.monthlyPlanId,
        title: data.title,
        amount: new Prisma.Decimal(data.amount.toString()),
      },
    });
    return FixedExpenseMapper.toEntity(created);
  }

  async update(
    id: string,
    data: {
      title?: string;
      amount?: Decimal;
    }
  ): Promise<FixedExpenseEntity> {
    const updated = await this.client.fixedExpense.update({
      where: { id },
      data: {
        ...(data.title !== undefined ? { title: data.title } : {}),
        ...(data.amount !== undefined
          ? { amount: new Prisma.Decimal(data.amount.toString()) }
          : {}),
      },
    });
    return FixedExpenseMapper.toEntity(updated);
  }

  async delete(id: string): Promise<void> {
    await this.client.fixedExpense.delete({ where: { id } });
  }
}
