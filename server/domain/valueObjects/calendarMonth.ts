import { DomainError } from "../errors.js";

export const MIN_YEAR = 1;
export const MAX_YEAR = 9999;

const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export class CalendarMonth {
  private constructor(
    readonly year: number,
    readonly month: number // 1-12
  ) {
    Object.freeze(this);
  }

  /** Parses a strict "YYYY-MM" string. */
  static fromString(raw: string): CalendarMonth {
    const match = /^(\d{4})-(\d{2})$/.exec(raw);
    if (!match) {
      throw new DomainError(`Invalid month: "${raw}" (expected YYYY-MM)`);
    }
    return CalendarMonth.fromParts(Number(match[1]), Number(match[2]));
  }

  static fromParts(year: number, month: number): CalendarMonth {
    if (!Number.isInteger(year) || !Number.isInteger(month)) {
      throw new DomainError(`Invalid month: ${year}-${month} (parts must be integers)`);
    }
    if (year < MIN_YEAR || year > MAX_YEAR) {
      throw new DomainError(
        `Invalid month: year ${year} out of range (${MIN_YEAR}-${MAX_YEAR})`
      );
    }
    if (month < 1 || month > 12) {
      throw new DomainError(`Invalid month: ${month} (expected 1-12)`);
    }
    return new CalendarMonth(year, month);
  }

  daysInMonth(): number {
    return this.month === 2 && isLeapYear(this.year)
      ? 29
      : DAYS_IN_MONTH[this.month - 1]!;
  }

  previous(): CalendarMonth {
    return this.month === 1
      ? CalendarMonth.fromParts(this.year - 1, 12)
      : CalendarMonth.fromParts(this.year, this.month - 1);
  }

  next(): CalendarMonth {
    return this.month === 12
      ? CalendarMonth.fromParts(this.year + 1, 1)
      : CalendarMonth.fromParts(this.year, this.month + 1);
  }

  equals(other: CalendarMonth): boolean {
    return this.compareTo(other) === 0;
  }

  /** Negative, zero, or positive, so it works with Array.sort. */
  compareTo(other: CalendarMonth): number {
    return this.year - other.year || this.month - other.month;
  }

  toString(): string {
    return `${String(this.year).padStart(4, "0")}-${String(this.month).padStart(2, "0")}`;
  }
}
