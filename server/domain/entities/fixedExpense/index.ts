import { Decimal, toDecimal } from "../../valueObjects/decimal.js";
import { validateFixedExpenseAmount, validateFixedExpenseTitle } from "./validators.js";

export interface FixedExpenseEntity {
  id: string | null;
  monthlyPlanId: string;
  title: string;
  amount: Decimal;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export class FixedExpense implements FixedExpenseEntity {
  id: string | null;
  monthlyPlanId: string;
  title: string;
  amount: Decimal;
  createdAt: Date | null;
  updatedAt: Date | null;

  constructor(data: FixedExpenseEntity) {
    this.id = data.id;
    this.monthlyPlanId = data.monthlyPlanId;
    this.title = data.title.trim();
    this.amount = toDecimal(data.amount);
    this.createdAt = data.createdAt;
    this.updatedAt = data.updatedAt;

    this.validate();
  }

  validate(): void {
    validateFixedExpenseTitle(this.title);
    validateFixedExpenseAmount(this.amount);
  }
}
