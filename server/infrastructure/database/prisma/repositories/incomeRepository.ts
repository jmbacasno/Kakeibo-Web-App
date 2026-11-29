import { Prisma, PrismaClient } from "@prisma/client";
import { IncomeEntity } from "../../../../domain/entities/income/index.js";
import { IncomeRepositoryInterface } from "../../../../application/ports/repositories/incomeRepositoryInterface.js";
import { Decimal } from "../../../../domain/valueObjects/decimal.js";
import { prisma } from "../client.js";
import { IncomeMapper } from "../mappers/incomeMapper.js";

type DbClient = PrismaClient | Prisma.TransactionClient;

export class IncomeRepository implements IncomeRepositoryInterface {
  constructor(private readonly client: DbClient = prisma) {}

  async findManyByPlanIdAndUserId(planId: string, userId: string): Promise<IncomeEntity[]> {
    const rows = await this.client.income.findMany({
      where: {
        monthlyPlanId: planId,
        monthlyPlan: { userId },
      },
      orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    });
    return rows.map(IncomeMapper.toEntity);
  }

  async findByIdAndUserId(id: string, userId: string): Promise<IncomeEntity | null> {
    const row = await this.client.income.findFirst({
      where: {
        id,
        monthlyPlan: { userId },
      },
    });
    return row ? IncomeMapper.toEntity(row) : null;
  }

  async create(data: {
    monthlyPlanId: string;
    source: string;
    amount: Decimal;
  }): Promise<IncomeEntity> {
    const created = await this.client.income.create({
      data: {
        monthlyPlanId: data.monthlyPlanId,
        source: data.source,
        amount: new Prisma.Decimal(data.amount.toString()),
      },
    });
    return IncomeMapper.toEntity(created);
  }

  async update(
    id: string,
    data: {
      source?: string;
      amount?: Decimal;
    }
  ): Promise<IncomeEntity> {
    const updated = await this.client.income.update({
      where: { id },
      data: {
        ...(data.source !== undefined ? { source: data.source } : {}),
        ...(data.amount !== undefined
          ? { amount: new Prisma.Decimal(data.amount.toString()) }
          : {}),
      },
    });
    return IncomeMapper.toEntity(updated);
  }

  async delete(id: string): Promise<void> {
    await this.client.income.delete({ where: { id } });
  }
}
