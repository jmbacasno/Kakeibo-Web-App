import { CalendarDate } from "../../valueObjects/calendarDate.js";
import { Decimal, toDecimal } from "../../valueObjects/decimal.js";
import { KakeiboCategory, parseKakeiboCategory } from "../../valueObjects/kakeiboCategory.js";
import {
  validateVariableExpenseAmount,
  validateVariableExpenseNotes,
  validateVariableExpenseTitle,
} from "./validators.js";

export interface VariableExpenseEntity {
  id: number | null;
  monthlyPlanId: number;
  title: string;
  amount: Decimal;
  category: KakeiboCategory;
  date: CalendarDate;
  notes: string | null;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export class VariableExpense implements VariableExpenseEntity {
  id: number | null;
  monthlyPlanId: number;
  title: string;
  amount: Decimal;
  category: KakeiboCategory;
  date: CalendarDate;
  notes: string | null;
  createdAt: Date | null;
  updatedAt: Date | null;

  constructor(data: VariableExpenseEntity) {
    this.id = data.id;
    this.monthlyPlanId = data.monthlyPlanId;
    this.title = data.title.trim();
    this.amount = toDecimal(data.amount);
    this.category = parseKakeiboCategory(data.category);
    this.date = data.date;
    const trimmedNotes =
      data.notes !== undefined && data.notes !== null ? data.notes.trim() : "";
    this.notes = trimmedNotes ? trimmedNotes : null;
    this.createdAt = data.createdAt;
    this.updatedAt = data.updatedAt;

    this.validate();
  }

  validate(): void {
    validateVariableExpenseTitle(this.title);
    validateVariableExpenseAmount(this.amount);
    validateVariableExpenseNotes(this.notes);
  }
}
