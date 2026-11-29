import { Prisma, PrismaClient } from "@prisma/client";
import { MonthlyReflection } from "../../../../domain/entities/monthlyReflection/index.js";
import {
  MonthlyReflectionRepositoryInterface,
  ReflectionFilterParams,
  ReflectionWriteData,
} from "../../../../application/ports/repositories/monthlyReflectionRepositoryInterface.js";
import { Decimal } from "../../../../domain/valueObjects/decimal.js";
import { prisma } from "../client.js";
import { MonthlyReflectionMapper } from "../mappers/monthlyReflectionMapper.js";

type DbClient = PrismaClient | Prisma.TransactionClient;

const reflectionInclude = {
  monthlyPlan: {
    select: {
      month: true,
      year: true,
    },
  },
} as const;

function toNullablePrismaDecimal(value: Decimal | null): Prisma.Decimal | null {
  return value === null ? null : new Prisma.Decimal(value.toString());
}

function toPrismaWriteData(data: ReflectionWriteData) {
  return {
    status: data.status,
    completedAt: data.completedAt,
    incomeNote: data.incomeNote,
    savingsNote: data.savingsNote,
    spendingNote: data.spendingNote,
    improvementNote: data.improvementNote,
    totalIncome: toNullablePrismaDecimal(data.totalIncome),
    totalFixedExpenses: toNullablePrismaDecimal(data.totalFixedExpenses),
    needsSpent: toNullablePrismaDecimal(data.needsSpent),
    wantsSpent: toNullablePrismaDecimal(data.wantsSpent),
    cultureSpent: toNullablePrismaDecimal(data.cultureSpent),
    unexpectedSpent: toNullablePrismaDecimal(data.unexpectedSpent),
    actualSavings: toNullablePrismaDecimal(data.actualSavings),
  };
}

export class MonthlyReflectionRepository implements MonthlyReflectionRepositoryInterface {
  constructor(private readonly client: DbClient = prisma) {}

  async findManyByUserId(
    userId: string,
    filters: ReflectionFilterParams
  ): Promise<MonthlyReflection[]> {
    const planFilter: Prisma.MonthlyPlanWhereInput = { userId };
    if (filters.month !== undefined) planFilter.month = filters.month;
    if (filters.year !== undefined) planFilter.year = filters.year;

    const where: Prisma.MonthlyReflectionWhereInput = {
      monthlyPlan: planFilter,
    };
    if (filters.planId) {
      where.monthlyPlanId = filters.planId;
    }

    const rows = await this.client.monthlyReflection.findMany({
      where,
      include: reflectionInclude,
      orderBy: [{ monthlyPlan: { year: "desc" } }, { monthlyPlan: { month: "desc" } }],
    });
    return rows.map(MonthlyReflectionMapper.toEntity);
  }

  async findByIdAndUserId(id: string, userId: string): Promise<MonthlyReflection | null> {
    const row = await this.client.monthlyReflection.findFirst({
      where: {
        id,
        monthlyPlan: { userId },
      },
      include: reflectionInclude,
    });
    return row ? MonthlyReflectionMapper.toEntity(row) : null;
  }

  async findByPlanId(monthlyPlanId: string): Promise<MonthlyReflection | null> {
    const row = await this.client.monthlyReflection.findUnique({
      where: { monthlyPlanId },
      include: reflectionInclude,
    });
    return row ? MonthlyReflectionMapper.toEntity(row) : null;
  }

  async create(
    data: ReflectionWriteData & { monthlyPlanId: string }
  ): Promise<MonthlyReflection> {
    const created = await this.client.monthlyReflection.create({
      data: {
        monthlyPlanId: data.monthlyPlanId,
        ...toPrismaWriteData(data),
      },
      include: reflectionInclude,
    });
    return MonthlyReflectionMapper.toEntity(created);
  }

  async update(id: string, data: ReflectionWriteData): Promise<MonthlyReflection> {
    const updated = await this.client.monthlyReflection.update({
      where: { id },
      data: toPrismaWriteData(data),
      include: reflectionInclude,
    });
    return MonthlyReflectionMapper.toEntity(updated);
  }

  async delete(id: string): Promise<void> {
    await this.client.monthlyReflection.delete({ where: { id } });
  }
}
