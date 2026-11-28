import { DomainError } from "../errors.js";

export const KAKEIBO_CATEGORIES = ["NEEDS", "WANTS", "CULTURE", "UNEXPECTED"] as const;

export type KakeiboCategory = (typeof KAKEIBO_CATEGORIES)[number];

export const KAKEIBO_CATEGORY_LABELS: Record<KakeiboCategory, string> = {
  NEEDS: "Needs",
  WANTS: "Wants",
  CULTURE: "Culture",
  UNEXPECTED: "Unexpected",
};

export function parseKakeiboCategory(raw: string): KakeiboCategory {
  if (raw === "NEEDS" || raw === "WANTS" || raw === "CULTURE" || raw === "UNEXPECTED") {
    return raw;
  }
  throw new DomainError(`Invalid kakeibo category: "${raw}"`, "INVALID_EXPENSE_CATEGORY");
}
