import { DomainError } from "../../errors.js";

export class InvalidVariableExpenseAmountError extends DomainError {
  constructor() {
    super("Variable expense amount must be greater than zero", "INVALID_VARIABLE_EXPENSE_AMOUNT");
    this.name = "InvalidVariableExpenseAmountError";
  }
}

export class EmptyVariableExpenseTitleError extends DomainError {
  constructor() {
    super("Variable expense title cannot be empty", "EMPTY_VARIABLE_EXPENSE_TITLE");
    this.name = "EmptyVariableExpenseTitleError";
  }
}

export class InvalidVariableExpenseNotesError extends DomainError {
  constructor() {
    super("Variable expense notes cannot exceed 2000 characters", "INVALID_VARIABLE_EXPENSE_NOTES");
    this.name = "InvalidVariableExpenseNotesError";
  }
}
