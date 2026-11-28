import { DomainError } from "../../errors.js";

export class InvalidPlanYearError extends DomainError {
  constructor() {
    super("Plan year must be between 2000 and 2100", "INVALID_PLAN_YEAR");
    this.name = "InvalidPlanYearError";
  }
}

export class NegativePlanAmountError extends DomainError {
  constructor(field: string) {
    super(`${field} cannot be negative`, "NEGATIVE_PLAN_AMOUNT");
    this.name = "NegativePlanAmountError";
  }
}
