import { VariableExpense as PrismaVariableExpense } from "@prisma/client";
import { VariableExpense } from "../../../../domain/entities/variableExpense/index.js";
import { CalendarDate } from "../../../../domain/valueObjects/calendarDate.js";
import { toDecimal } from "../../../../domain/valueObjects/decimal.js";
import { parseKakeiboCategory } from "../../../../domain/valueObjects/kakeiboCategory.js";

export class VariableExpenseMapper {
  static toEntity(raw: PrismaVariableExpense): VariableExpense {
    return new VariableExpense({
      id: raw.id,
      monthlyPlanId: raw.monthlyPlanId,
      title: raw.title,
      amount: toDecimal(raw.amount),
      category: parseKakeiboCategory(raw.category),
      date: CalendarDate.fromString(raw.date),
      notes: raw.notes ?? null,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
    });
  }
}
