import { Prisma, PrismaClient } from "@prisma/client";
import { KakeiboBudgets, MonthlyPlan } from "../../../../domain/entities/monthlyPlan/index.js";
import {
  AvailablePlanPeriod,
  MonthlyPlanRepositoryInterface,
} from "../../../../application/ports/repositories/monthlyPlanRepositoryInterface.js";
import { CalendarMonth } from "../../../../domain/valueObjects/calendarMonth.js";
import { Decimal } from "../../../../domain/valueObjects/decimal.js";
import { prisma } from "../client.js";
import { MonthlyPlanMapper } from "../mappers/monthlyPlanMapper.js";

type DbClient = PrismaClient | Prisma.TransactionClient;

const planFullInclude = {
  incomes: {
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
  },
  fixedExpenses: {
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
  },
  variableExpenses: {
    orderBy: [{ date: "desc" }, { createdAt: "desc" }, { id: "desc" }],
  },
} satisfies Prisma.MonthlyPlanInclude;

export class MonthlyPlanRepository implements MonthlyPlanRepositoryInterface {
  constructor(private readonly client: DbClient = prisma) {}

  async findAllByUserId(userId: string): Promise<MonthlyPlan[]> {
    const rows = await this.client.monthlyPlan.findMany({
      where: { userId },
      include: planFullInclude,
      orderBy: [{ year: "desc" }, { month: "desc" }],
    });
    return rows.map(MonthlyPlanMapper.toEntity);
  }

  async findAvailablePeriodsByUserId(userId: string): Promise<AvailablePlanPeriod[]> {
    const rows = await this.client.monthlyPlan.findMany({
      where: { userId },
      select: {
        id: true,
        month: true,
        year: true,
      },
      orderBy: [{ year: "desc" }, { month: "desc" }],
    });
    return rows.map((r) => ({
      id: r.id,
      month: CalendarMonth.fromParts(r.year, r.month),
    }));
  }

  async findByIdAndUserId(id: string, userId: string): Promise<MonthlyPlan | null> {
    const row = await this.client.monthlyPlan.findFirst({
      where: { id, userId },
      include: planFullInclude,
    });
    return row ? MonthlyPlanMapper.toEntity(row) : null;
  }

  async findByPeriodAndUserId(month: CalendarMonth, userId: string): Promise<MonthlyPlan | null> {
    const row = await this.client.monthlyPlan.findFirst({
      where: { month: month.month, year: month.year, userId },
      include: planFullInclude,
    });
    return row ? MonthlyPlanMapper.toEntity(row) : null;
  }

  async create(data: {
    userId: string;
    month: CalendarMonth;
    targetSavings: Decimal;
    budgets: KakeiboBudgets;
  }): Promise<MonthlyPlan> {
    const created = await this.client.monthlyPlan.create({
      data: {
        userId: data.userId,
        month: data.month.month,
        year: data.month.year,
        targetSavings: new Prisma.Decimal(data.targetSavings.toString()),
        needsBudget: new Prisma.Decimal(data.budgets.NEEDS.toString()),
        wantsBudget: new Prisma.Decimal(data.budgets.WANTS.toString()),
        cultureBudget: new Prisma.Decimal(data.budgets.CULTURE.toString()),
        unexpectedBudget: new Prisma.Decimal(data.budgets.UNEXPECTED.toString()),
      },
      include: planFullInclude,
    });
    return MonthlyPlanMapper.toEntity(created);
  }

  async update(
    id: string,
    data: {
      targetSavings?: Decimal;
      budgets?: Partial<KakeiboBudgets>;
    }
  ): Promise<MonthlyPlan> {
    const updated = await this.client.monthlyPlan.update({
      where: { id },
      data: {
        ...(data.targetSavings !== undefined
          ? { targetSavings: new Prisma.Decimal(data.targetSavings.toString()) }
          : {}),
        ...(data.budgets?.NEEDS !== undefined
          ? { needsBudget: new Prisma.Decimal(data.budgets.NEEDS.toString()) }
          : {}),
        ...(data.budgets?.WANTS !== undefined
          ? { wantsBudget: new Prisma.Decimal(data.budgets.WANTS.toString()) }
          : {}),
        ...(data.budgets?.CULTURE !== undefined
          ? { cultureBudget: new Prisma.Decimal(data.budgets.CULTURE.toString()) }
          : {}),
        ...(data.budgets?.UNEXPECTED !== undefined
          ? { unexpectedBudget: new Prisma.Decimal(data.budgets.UNEXPECTED.toString()) }
          : {}),
      },
      include: planFullInclude,
    });
    return MonthlyPlanMapper.toEntity(updated);
  }
}
