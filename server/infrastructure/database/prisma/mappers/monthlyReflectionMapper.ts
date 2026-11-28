import { MonthlyReflection as PrismaMonthlyReflection } from "@prisma/client";
import { MonthlyReflection } from "../../../../domain/entities/monthlyReflection/index.js";
import { CalendarMonth } from "../../../../domain/valueObjects/calendarMonth.js";
import { toDecimal } from "../../../../domain/valueObjects/decimal.js";
import { parseReflectionStatus } from "../../../../domain/valueObjects/reflectionStatus.js";

export type PrismaReflectionPlanPeriod = {
  month: number;
  year: number;
};

export type PrismaReflectionWithPlan = PrismaMonthlyReflection & {
  monthlyPlan?: PrismaReflectionPlanPeriod | null;
};

export class MonthlyReflectionMapper {
  static toEntity(raw: PrismaReflectionWithPlan): MonthlyReflection {
    return new MonthlyReflection({
      id: raw.id,
      monthlyPlanId: raw.monthlyPlanId,
      status: parseReflectionStatus(raw.status),
      completedAt: raw.completedAt,
      incomeNote: raw.incomeNote,
      savingsNote: raw.savingsNote,
      spendingNote: raw.spendingNote,
      improvementNote: raw.improvementNote,
      totalIncome: raw.totalIncome !== null ? toDecimal(raw.totalIncome) : null,
      totalFixedExpenses:
        raw.totalFixedExpenses !== null ? toDecimal(raw.totalFixedExpenses) : null,
      needsSpent: raw.needsSpent !== null ? toDecimal(raw.needsSpent) : null,
      wantsSpent: raw.wantsSpent !== null ? toDecimal(raw.wantsSpent) : null,
      cultureSpent: raw.cultureSpent !== null ? toDecimal(raw.cultureSpent) : null,
      unexpectedSpent: raw.unexpectedSpent !== null ? toDecimal(raw.unexpectedSpent) : null,
      actualSavings: raw.actualSavings !== null ? toDecimal(raw.actualSavings) : null,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
      month: raw.monthlyPlan
        ? CalendarMonth.fromParts(raw.monthlyPlan.year, raw.monthlyPlan.month)
        : null,
    });
  }
}
