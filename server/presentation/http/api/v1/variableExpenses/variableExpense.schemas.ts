import { z } from "zod";
import { CalendarDate } from "../../../../../domain/valueObjects/calendarDate.js";
import { KAKEIBO_CATEGORIES } from "../../../../../domain/valueObjects/kakeiboCategory.js";
import "../../../docs/commonResponses.js";

const dateInputSchema = z
  .string({ error: "Date must be a valid YYYY-MM-DD date" })
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be a valid YYYY-MM-DD date")
  .refine((val) => {
    try {
      CalendarDate.fromString(val);
      return true;
    } catch {
      return false;
    }
  }, "Date must be a valid calendar date")
  .openapi({ type: "string", format: "date", example: "2026-11-15" });

const categorySchema = z.enum(KAKEIBO_CATEGORIES, {
  error: "Category must be NEEDS, WANTS, CULTURE, or UNEXPECTED",
});

const optionalNotesSchema = z.preprocess((val) => {
  if (val === undefined) return undefined;
  if (val === null) return null;
  if (typeof val === "string") {
    const trimmed = val.trim();
    return trimmed === "" ? null : trimmed;
  }
  return val;
}, z.string().max(2000, "Notes cannot exceed 2000 characters").nullable());

export const createVariableExpenseSchema = z.object({
  monthlyPlanId: z.string().uuid("Invalid monthly plan ID"),
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(200, "Title is too long"),
  amount: z.coerce
    .number({ error: "Amount must be a valid number" })
    .positive("Amount must be greater than zero")
    .max(999999999.99, "Amount is too large"),
  category: categorySchema,
  date: dateInputSchema,
  notes: optionalNotesSchema.optional().default(null),
});

export const updateVariableExpenseSchema = z.object({
  monthlyPlanId: z.string().uuid("Invalid monthly plan ID").optional(),
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(200, "Title is too long")
    .optional(),
  amount: z.coerce
    .number({ error: "Amount must be a valid number" })
    .positive("Amount must be greater than zero")
    .max(999999999.99, "Amount is too large")
    .optional(),
  category: categorySchema.optional(),
  date: dateInputSchema.optional(),
  notes: optionalNotesSchema.optional(),
});

export const listVariableExpensesQuerySchema = z.object({
  planId: z.string().uuid("Invalid monthly plan ID").optional(),
  category: categorySchema.optional(),
  startDate: dateInputSchema.optional(),
  endDate: dateInputSchema.optional(),
  search: z.string().trim().max(120).optional(),
  sortBy: z.enum(["date", "title", "amount"]).optional().default("date"),
  sortOrder: z.enum(["asc", "desc"]).optional().default("desc"),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(500).optional().default(25),
});
