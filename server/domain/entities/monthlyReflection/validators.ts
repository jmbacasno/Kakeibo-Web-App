import { Decimal } from "../../valueObjects/decimal.js";
import { ReflectionStatus } from "../../valueObjects/reflectionStatus.js";
import {
  InvalidReflectionStateError,
  ReflectionNoteTooLongError,
} from "./errors.js";

const MAX_NOTE_LENGTH = 10000;

export function normalizeReflectionNote(note: string | null | undefined): string | null {
  if (note === undefined || note === null) return null;
  const trimmed = note.trim();
  return trimmed.length === 0 ? null : trimmed;
}

export function validateReflectionNote(note: string | null, fieldLabel: string): void {
  if (note !== null && note.length > MAX_NOTE_LENGTH) {
    throw new ReflectionNoteTooLongError(fieldLabel);
  }
}

export interface ReflectionSnapshotValues {
  totalIncome: Decimal | null;
  totalFixedExpenses: Decimal | null;
  needsSpent: Decimal | null;
  wantsSpent: Decimal | null;
  cultureSpent: Decimal | null;
  unexpectedSpent: Decimal | null;
  actualSavings: Decimal | null;
}

export function validateReflectionSnapshotState(
  status: ReflectionStatus,
  completedAt: Date | null,
  snapshot: ReflectionSnapshotValues
): void {
  const snapshotValues = Object.values(snapshot) as Array<Decimal | null>;

  if (status === "DRAFT") {
    if (completedAt !== null || snapshotValues.some((v) => v !== null)) {
      throw new InvalidReflectionStateError(
        "Draft reflections must not have completedAt or snapshot amounts."
      );
    }
    return;
  }

  if (!completedAt || Number.isNaN(completedAt.getTime())) {
    throw new InvalidReflectionStateError(
      "Completed reflections must have a valid completedAt timestamp."
    );
  }

  if (snapshotValues.some((v) => v === null || !v.isFinite())) {
    throw new InvalidReflectionStateError(
      "Completed reflections must include all financial snapshot values."
    );
  }
}
