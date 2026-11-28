import { FixedExpense as PrismaFixedExpense } from "@prisma/client";
import { FixedExpense } from "../../../../domain/entities/fixedExpense/index.js";
import { toDecimal } from "../../../../domain/valueObjects/decimal.js";

export class FixedExpenseMapper {
  static toEntity(raw: PrismaFixedExpense): FixedExpense {
    return new FixedExpense({
      id: raw.id,
      monthlyPlanId: raw.monthlyPlanId,
      title: raw.title,
      amount: toDecimal(raw.amount),
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
    });
  }
}
