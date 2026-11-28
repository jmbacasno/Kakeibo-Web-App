import { Decimal } from "../../valueObjects/decimal.js";
import { EmptyIncomeSourceError, InvalidIncomeAmountError } from "./errors.js";

export function validateIncomeSource(source: string): void {
  if (!source || source.trim() === "" || source.trim().length > 120) {
    throw new EmptyIncomeSourceError();
  }
}

export function validateIncomeAmount(amount: Decimal): void {
  if (!amount.isFinite() || amount.lte(0)) {
    throw new InvalidIncomeAmountError();
  }
}
