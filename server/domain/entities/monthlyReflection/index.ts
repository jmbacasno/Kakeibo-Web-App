import { CalendarMonth } from "../../valueObjects/calendarMonth.js";
import { Decimal, toDecimal } from "../../valueObjects/decimal.js";
import {
  parseReflectionStatus,
  ReflectionStatus,
} from "../../valueObjects/reflectionStatus.js";
import {
  normalizeReflectionNote,
  validateReflectionNote,
  validateReflectionSnapshotState,
} from "./validators.js";

export interface MonthlyReflectionEntity {
  id: string | null;
  monthlyPlanId: string;
  status: ReflectionStatus;
  completedAt: Date | null;
  incomeNote: string | null;
  savingsNote: string | null;
  spendingNote: string | null;
  improvementNote: string | null;
  totalIncome: Decimal | null;
  totalFixedExpenses: Decimal | null;
  needsSpent: Decimal | null;
  wantsSpent: Decimal | null;
  cultureSpent: Decimal | null;
  unexpectedSpent: Decimal | null;
  actualSavings: Decimal | null;
  createdAt: Date | null;
  updatedAt: Date | null;
  month?: CalendarMonth | null;
}

function toOptionalDecimal(val: Decimal | number | string | null | undefined): Decimal | null {
  if (val === undefined || val === null) return null;
  return toDecimal(val);
}

export class MonthlyReflection implements MonthlyReflectionEntity {
  id: string | null;
  monthlyPlanId: string;
  status: ReflectionStatus;
  completedAt: Date | null;
  incomeNote: string | null;
  savingsNote: string | null;
  spendingNote: string | null;
  improvementNote: string | null;
  totalIncome: Decimal | null;
  totalFixedExpenses: Decimal | null;
  needsSpent: Decimal | null;
  wantsSpent: Decimal | null;
  cultureSpent: Decimal | null;
  unexpectedSpent: Decimal | null;
  actualSavings: Decimal | null;
  createdAt: Date | null;
  updatedAt: Date | null;
  month?: CalendarMonth | null;

  constructor(data: MonthlyReflectionEntity) {
    this.id = data.id;
    this.monthlyPlanId = data.monthlyPlanId;
    this.status = parseReflectionStatus(data.status);
    this.completedAt = data.completedAt ?? null;
    this.incomeNote = normalizeReflectionNote(data.incomeNote);
    this.savingsNote = normalizeReflectionNote(data.savingsNote);
    this.spendingNote = normalizeReflectionNote(data.spendingNote);
    this.improvementNote = normalizeReflectionNote(data.improvementNote);
    this.totalIncome = toOptionalDecimal(data.totalIncome);
    this.totalFixedExpenses = toOptionalDecimal(data.totalFixedExpenses);
    this.needsSpent = toOptionalDecimal(data.needsSpent);
    this.wantsSpent = toOptionalDecimal(data.wantsSpent);
    this.cultureSpent = toOptionalDecimal(data.cultureSpent);
    this.unexpectedSpent = toOptionalDecimal(data.unexpectedSpent);
    this.actualSavings = toOptionalDecimal(data.actualSavings);
    this.createdAt = data.createdAt;
    this.updatedAt = data.updatedAt;
    this.month = data.month ?? null;

    this.validate();
  }

  isCompleted(): boolean {
    return this.status === "COMPLETED";
  }

  validate(): void {
    validateReflectionNote(this.incomeNote, "Income note");
    validateReflectionNote(this.savingsNote, "Savings note");
    validateReflectionNote(this.spendingNote, "Spending note");
    validateReflectionNote(this.improvementNote, "Improvement note");
    validateReflectionSnapshotState(this.status, this.completedAt, {
      totalIncome: this.totalIncome,
      totalFixedExpenses: this.totalFixedExpenses,
      needsSpent: this.needsSpent,
      wantsSpent: this.wantsSpent,
      cultureSpent: this.cultureSpent,
      unexpectedSpent: this.unexpectedSpent,
      actualSavings: this.actualSavings,
    });
  }
}
