import { DomainError } from "../errors.js";

export class Email {
  private static readonly MAX_LENGTH = 254;
  // Pragmatic check: something@something.tld, no spaces.
  private static readonly PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  private constructor(private readonly _value: string) {}

  static fromString(raw: string): Email {
    if (typeof raw !== "string") {
      throw new DomainError("Email is required");
    }

    const normalized = raw.trim().toLowerCase();

    if (normalized.length === 0) {
      throw new DomainError("Email is required");
    }
    if (normalized.length > Email.MAX_LENGTH) {
      throw new DomainError("Email is too long");
    }
    if (!Email.PATTERN.test(normalized)) {
      throw new DomainError("Invalid email format");
    }

    return new Email(normalized);
  }

  get value(): string {
    return this._value;
  }

  equals(other: Email): boolean {
    return this._value === other._value;
  }

  toString(): string {
    return this._value;
  }
}
