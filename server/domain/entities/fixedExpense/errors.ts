import { DomainError } from "../../errors.js";

export class EmptyFixedExpenseTitleError extends DomainError {
  constructor() {
    super("Fixed expense title cannot be empty", "EMPTY_FIXED_EXPENSE_TITLE");
    this.name = "EmptyFixedExpenseTitleError";
  }
}

export class InvalidFixedExpenseAmountError extends DomainError {
  constructor() {
    super("Fixed expense amount must be greater than zero", "INVALID_FIXED_EXPENSE_AMOUNT");
    this.name = "InvalidFixedExpenseAmountError";
  }
}
