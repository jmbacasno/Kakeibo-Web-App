import { Decimal as DecimalJs } from "decimal.js";
import { DomainError } from "../errors.js";

export const Decimal = DecimalJs.clone({
  precision: 28,
  rounding: DecimalJs.ROUND_HALF_UP,
  toExpNeg: -1e9, // never use exponential notation in toString()
  toExpPos: 1e9,
});
export type Decimal = InstanceType<typeof Decimal>;

/** What the strict converter accepts: a value must be present. */
export type DecimalValue = DecimalJs.Value | bigint | { toString(): string };

/** What the lenient converter accepts: a missing value is allowed. */
export type DecimalInput = DecimalValue | null | undefined;

export const ZERO_DECIMAL = new Decimal(0);

/** Strict: throws DomainError on missing, empty, non-numeric or non-finite input. */
export function toDecimal(value: DecimalValue): Decimal {
  if (value === null || value === undefined || value === "") {
    throw new DomainError("Invalid decimal: value is required");
  }

  let result: Decimal;
  try {
    result = new Decimal(
      typeof value === "string" ||
        typeof value === "number" ||
        typeof value === "bigint" ||
        value instanceof DecimalJs // true for any decimal.js clone
        ? value
        : value.toString()
    );
  } catch {
    throw new DomainError(`Invalid decimal: ${String(value)}`);
  }

  if (!result.isFinite()) {
    throw new DomainError(`Invalid decimal: ${String(value)} (must be finite)`);
  }
  return result;
}

/**
 * Lenient: null, undefined and "" become zero (e.g. nullable DB columns).
 * Anything else is still validated strictly.
 */
export function toDecimalOrZero(value: DecimalInput): Decimal {
  if (value === null || value === undefined || value === "") {
    return ZERO_DECIMAL;
  }
  return toDecimal(value);
}

/** Sums values, treating missing entries as zero. Invalid entries still throw. */
export function sumDecimals(values: Iterable<DecimalInput>): Decimal {
  let total = ZERO_DECIMAL;
  for (const v of values) {
    total = total.plus(toDecimalOrZero(v));
  }
  return total;
}

export function toNumber(value: DecimalInput, decimalPlaces: number = 2): number {
  if (!Number.isInteger(decimalPlaces) || decimalPlaces < 0 || decimalPlaces > 20) {
    throw new DomainError(
      `Invalid decimal places: ${decimalPlaces} (expected integer between 0 and 20)`
    );
  }
  return Number(toDecimalOrZero(value).toFixed(decimalPlaces, Decimal.ROUND_HALF_UP));
}
