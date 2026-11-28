import { DomainError } from "../errors.js";

export const REFLECTION_STATUSES = ["DRAFT", "COMPLETED"] as const;

export type ReflectionStatus = (typeof REFLECTION_STATUSES)[number];

export function parseReflectionStatus(raw: string): ReflectionStatus {
  if (raw === "DRAFT" || raw === "COMPLETED") {
    return raw;
  }
  throw new DomainError(
    `Invalid reflection status "${raw}". Expected DRAFT or COMPLETED.`,
    "INVALID_REFLECTION_STATUS"
  );
}
