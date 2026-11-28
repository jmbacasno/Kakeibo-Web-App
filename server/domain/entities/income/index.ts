import { Decimal, toDecimal } from "../../valueObjects/decimal.js";
import { validateIncomeAmount, validateIncomeSource } from "./validators.js";

export interface IncomeEntity {
  id: number | null;
  monthlyPlanId: number;
  source: string;
  amount: Decimal;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export class Income implements IncomeEntity {
  id: number | null;
  monthlyPlanId: number;
  source: string;
  amount: Decimal;
  createdAt: Date | null;
  updatedAt: Date | null;

  constructor(data: IncomeEntity) {
    this.id = data.id;
    this.monthlyPlanId = data.monthlyPlanId;
    this.source = data.source.trim();
    this.amount = toDecimal(data.amount);
    this.createdAt = data.createdAt;
    this.updatedAt = data.updatedAt;

    this.validate();
  }

  validate(): void {
    validateIncomeSource(this.source);
    validateIncomeAmount(this.amount);
  }
}
