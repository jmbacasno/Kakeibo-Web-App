import { Prisma, PrismaClient } from "@prisma/client";
import { VariableExpenseEntity } from "../../../../domain/entities/variableExpense/index.js";
import {
  PaginatedVariableExpensesResult,
  VariableExpenseFilterParams,
  VariableExpenseRepositoryInterface,
} from "../../../../application/ports/repositories/variableExpenseRepositoryInterface.js";
import { CalendarDate } from "../../../../domain/valueObjects/calendarDate.js";
import { Decimal, toDecimal } from "../../../../domain/valueObjects/decimal.js";
import {
  KAKEIBO_CATEGORIES,
  KakeiboCategory,
} from "../../../../domain/valueObjects/kakeiboCategory.js";
import { prisma } from "../client.js";
import { VariableExpenseMapper } from "../mappers/variableExpenseMapper.js";

type DbClient = PrismaClient | Prisma.TransactionClient;

export class VariableExpenseRepository implements VariableExpenseRepositoryInterface {
  constructor(private readonly client: DbClient = prisma) {}

  async findAllByPlanIdAndUserId(planId: string, userId: string): Promise<VariableExpenseEntity[]> {
    const rows = await this.client.variableExpense.findMany({
      where: {
        monthlyPlanId: planId,
        monthlyPlan: { userId },
      },
      orderBy: [{ date: "desc" }, { createdAt: "desc" }, { id: "desc" }],
    });
    return rows.map(VariableExpenseMapper.toEntity);
  }

  async findManyByUserId(
    userId: string,
    filters: VariableExpenseFilterParams
  ): Promise<PaginatedVariableExpensesResult> {
    const where: Prisma.VariableExpenseWhereInput = {
      monthlyPlan: { userId },
    };

    if (filters.planId) {
      where.monthlyPlanId = filters.planId;
    }
    if (filters.category) {
      where.category = filters.category;
    }
    if (filters.startDate || filters.endDate) {
      const dateFilter: Prisma.StringFilter = {};
      if (filters.startDate) {
        dateFilter.gte = filters.startDate.toISODate();
      }
      if (filters.endDate) {
        dateFilter.lte = filters.endDate.toISODate();
      }
      where.date = dateFilter;
    }
    if (filters.search) {
      where.OR = [
        { title: { contains: filters.search, mode: "insensitive" } },
        { notes: { contains: filters.search, mode: "insensitive" } },
      ];
    }

    const orderBy: Prisma.VariableExpenseOrderByWithRelationInput[] =
      filters.sortBy === "amount"
        ? [{ amount: filters.sortOrder }, { date: "desc" }, { id: "desc" }]
        : filters.sortBy === "title"
        ? [{ title: filters.sortOrder }, { date: "desc" }, { id: "desc" }]
        : [{ date: filters.sortOrder }, { createdAt: filters.sortOrder }, { id: "desc" }];

    const skip = (filters.page - 1) * filters.limit;

    const [rows, total, grouped] = await Promise.all([
      this.client.variableExpense.findMany({
        where,
        orderBy,
        skip,
        take: filters.limit,
      }),
      this.client.variableExpense.count({ where }),
      this.client.variableExpense.groupBy({
        by: ["category"],
        where,
        _sum: { amount: true },
      }),
    ]);

    const byCategory = Object.fromEntries(
      KAKEIBO_CATEGORIES.map((cat) => [cat, 0])
    ) as Record<KakeiboCategory, number>;

    let totalDecimal = toDecimal(0);
    for (const group of grouped) {
      const cat = group.category as KakeiboCategory;
      const amountDecimal = toDecimal(group._sum.amount?.toString() ?? "0");
      byCategory[cat] = amountDecimal.toNumber();
      totalDecimal = totalDecimal.plus(amountDecimal);
    }

    return {
      variableExpenses: rows.map(VariableExpenseMapper.toEntity),
      total,
      summary: {
        totalAmount: totalDecimal.toNumber(),
        byCategory,
      },
    };
  }

  async findByIdAndUserId(id: string, userId: string): Promise<VariableExpenseEntity | null> {
    const row = await this.client.variableExpense.findFirst({
      where: {
        id,
        monthlyPlan: { userId },
      },
    });
    return row ? VariableExpenseMapper.toEntity(row) : null;
  }

  async create(data: {
    monthlyPlanId: string;
    title: string;
    amount: Decimal;
    category: KakeiboCategory;
    date: CalendarDate;
    notes: string | null;
  }): Promise<VariableExpenseEntity> {
    const created = await this.client.variableExpense.create({
      data: {
        monthlyPlanId: data.monthlyPlanId,
        title: data.title,
        amount: new Prisma.Decimal(data.amount.toString()),
        category: data.category,
        date: data.date.toISODate(),
        notes: data.notes,
      },
    });
    return VariableExpenseMapper.toEntity(created);
  }

  async update(
    id: string,
    data: {
      monthlyPlanId?: string;
      title?: string;
      amount?: Decimal;
      category?: KakeiboCategory;
      date?: CalendarDate;
      notes?: string | null;
    }
  ): Promise<VariableExpenseEntity> {
    const updated = await this.client.variableExpense.update({
      where: { id },
      data: {
        ...(data.monthlyPlanId !== undefined ? { monthlyPlanId: data.monthlyPlanId } : {}),
        ...(data.title !== undefined ? { title: data.title } : {}),
        ...(data.amount !== undefined
          ? { amount: new Prisma.Decimal(data.amount.toString()) }
          : {}),
        ...(data.category !== undefined ? { category: data.category } : {}),
        ...(data.date !== undefined ? { date: data.date.toISODate() } : {}),
        ...(data.notes !== undefined ? { notes: data.notes } : {}),
      },
    });
    return VariableExpenseMapper.toEntity(updated);
  }

  async delete(id: string): Promise<void> {
    await this.client.variableExpense.delete({ where: { id } });
  }
}
