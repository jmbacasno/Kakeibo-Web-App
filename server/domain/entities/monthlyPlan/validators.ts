import { Decimal } from "../../valueObjects/decimal.js";
import { InvalidPlanYearError, NegativePlanAmountError } from "./errors.js";

export function validatePlanYear(year: number): void {
  if (!Number.isInteger(year) || year < 2000 || year > 2100) {
    throw new InvalidPlanYearError();
  }
}

export function validateNonNegativeAmount(amount: Decimal, fieldName: string): void {
  if (!amount.isFinite() || amount.lt(0)) {
    throw new NegativePlanAmountError(fieldName);
  }
}
