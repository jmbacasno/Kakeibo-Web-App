import { DomainError } from "../../errors.js";

export class EmptyIncomeSourceError extends DomainError {
  constructor() {
    super("Income source cannot be empty", "EMPTY_INCOME_SOURCE");
    this.name = "EmptyIncomeSourceError";
  }
}

export class InvalidIncomeAmountError extends DomainError {
  constructor() {
    super("Income amount must be greater than zero", "INVALID_INCOME_AMOUNT");
    this.name = "InvalidIncomeAmountError";
  }
}
