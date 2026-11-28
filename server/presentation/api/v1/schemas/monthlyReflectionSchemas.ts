import { z } from "zod";
import { REFLECTION_STATUSES } from "../../../../domain/valueObjects/reflectionStatus.js";

const reflectionStatusSchema = z.enum(REFLECTION_STATUSES, {
  error: "Status must be DRAFT or COMPLETED",
});

const optionalNoteSchema = z.preprocess((val) => {
  if (val === undefined) return undefined;
  if (val === null) return null;
  if (typeof val === "string") {
    const trimmed = val.trim();
    return trimmed === "" ? null : trimmed;
  }
  return val;
}, z.string().max(10000, "Note cannot exceed 10000 characters").nullable());

export const createReflectionSchema = z.object({
  monthlyPlanId: z.coerce.number().int().positive("Invalid monthly plan ID"),
  status: reflectionStatusSchema.optional().default("DRAFT"),
  incomeNote: optionalNoteSchema.optional().default(null),
  savingsNote: optionalNoteSchema.optional().default(null),
  spendingNote: optionalNoteSchema.optional().default(null),
  improvementNote: optionalNoteSchema.optional().default(null),
});

export const updateReflectionSchema = z.object({
  status: reflectionStatusSchema.optional(),
  incomeNote: optionalNoteSchema.optional(),
  savingsNote: optionalNoteSchema.optional(),
  spendingNote: optionalNoteSchema.optional(),
  improvementNote: optionalNoteSchema.optional(),
});

export const listReflectionsQuerySchema = z.object({
  planId: z.coerce.number().int().positive().optional(),
  month: z.coerce.number().int().min(1).max(12).optional(),
  year: z.coerce.number().int().min(2000).max(2100).optional(),
});
