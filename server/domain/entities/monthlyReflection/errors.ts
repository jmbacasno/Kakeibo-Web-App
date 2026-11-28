import { DomainError } from "../../errors.js";

export class InvalidReflectionStateError extends DomainError {
  constructor(message: string) {
    super(message, "INVALID_REFLECTION_STATE");
    this.name = "InvalidReflectionStateError";
  }
}

export class ReflectionNoteTooLongError extends DomainError {
  constructor(fieldLabel: string) {
    super(`${fieldLabel} cannot exceed 10000 characters.`, "REFLECTION_NOTE_TOO_LONG");
    this.name = "ReflectionNoteTooLongError";
  }
}
