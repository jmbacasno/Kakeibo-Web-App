import { Income as PrismaIncome } from "@prisma/client";
import { Income } from "../../../../domain/entities/income/index.js";
import { toDecimal } from "../../../../domain/valueObjects/decimal.js";

export class IncomeMapper {
  static toEntity(raw: PrismaIncome): Income {
    return new Income({
      id: raw.id,
      monthlyPlanId: raw.monthlyPlanId,
      source: raw.source,
      amount: toDecimal(raw.amount),
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
    });
  }
}
