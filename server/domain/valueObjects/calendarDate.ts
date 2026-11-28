import { DomainError } from "../errors.js";
import { CalendarMonth, MAX_YEAR, MIN_YEAR } from "./calendarMonth.js";

export type WeekOfMonth = 1 | 2 | 3 | 4;

/** UTC midnight for the given parts. Unlike Date.UTC, years 0-99 are not remapped to 1900-1999. */
function utcMidnight(year: number, month: number, day: number): Date {
  const d = new Date(0);
  d.setUTCFullYear(year, month - 1, day);
  return d;
}

export class CalendarDate {
  private constructor(
    readonly year: number,
    readonly month: number, // 1-12
    readonly day: number // 1-31
  ) {
    Object.freeze(this);
  }

  /** Parses a strict "YYYY-MM-DD" string. */
  static fromString(raw: string): CalendarDate {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
    if (!match) {
      throw new DomainError(`Invalid date: "${raw}" (expected YYYY-MM-DD)`);
    }
    return CalendarDate.fromParts(Number(match[1]), Number(match[2]), Number(match[3]));
  }

  static fromParts(year: number, month: number, day: number): CalendarDate {
    if (![year, month, day].every(Number.isInteger)) {
      throw new DomainError(`Invalid date: ${year}-${month}-${day} (parts must be integers)`);
    }
    if (year < MIN_YEAR || year > MAX_YEAR) {
      throw new DomainError(`Invalid date: year ${year} out of range (${MIN_YEAR}-${MAX_YEAR})`);
    }

    // build in UTC and read back: rejects impossible dates like 2026-02-30
    const check = utcMidnight(year, month, day);
    const valid =
      check.getUTCFullYear() === year &&
      check.getUTCMonth() === month - 1 &&
      check.getUTCDate() === day;

    if (!valid) {
      throw new DomainError(`Invalid date: ${year}-${month}-${day}`);
    }
    return new CalendarDate(year, month, day);
  }

  /** From a Date instance interpreted in UTC. */
  static fromDate(date: Date): CalendarDate {
    if (Number.isNaN(date.getTime())) {
      throw new DomainError("Invalid date");
    }
    return CalendarDate.fromParts(
      date.getUTCFullYear(),
      date.getUTCMonth() + 1,
      date.getUTCDate()
    );
  }

  toMonth(): CalendarMonth {
    return CalendarMonth.fromParts(this.year, this.month);
  }

  /** Days 1-7 = week 1, 8-14 = week 2, 15-21 = week 3, 22-31 = week 4. */
  weekOfMonth(): WeekOfMonth {
    return Math.min(Math.ceil(this.day / 7), 4) as WeekOfMonth;
  }

  isInMonth(month: CalendarMonth): boolean {
    return this.toMonth().equals(month);
  }

  equals(other: CalendarDate): boolean {
    return this.compareTo(other) === 0;
  }

  isBefore(other: CalendarDate): boolean {
    return this.compareTo(other) < 0;
  }

  isAfter(other: CalendarDate): boolean {
    return this.compareTo(other) > 0;
  }

  /** Negative, zero, or positive, so it works with Array.sort. */
  compareTo(other: CalendarDate): number {
    return (
      this.year - other.year ||
      this.month - other.month ||
      this.day - other.day
    );
  }

  toISODate(): string {
    const y = String(this.year).padStart(4, "0");
    const m = String(this.month).padStart(2, "0");
    const d = String(this.day).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  /** UTC midnight, for saving through Prisma. */
  toDate(): Date {
    return utcMidnight(this.year, this.month, this.day);
  }

  toString(): string {
    return this.toISODate();
  }
}
