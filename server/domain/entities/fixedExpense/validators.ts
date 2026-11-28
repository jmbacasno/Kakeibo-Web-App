import { Decimal } from "../../valueObjects/decimal.js";
import { EmptyFixedExpenseTitleError, InvalidFixedExpenseAmountError } from "./errors.js";

export function validateFixedExpenseTitle(title: string): void {
  if (!title || title.trim() === "" || title.trim().length > 120) {
    throw new EmptyFixedExpenseTitleError();
  }
}

export function validateFixedExpenseAmount(amount: Decimal): void {
  if (!amount.isFinite() || amount.lte(0)) {
    throw new InvalidFixedExpenseAmountError();
  }
}
