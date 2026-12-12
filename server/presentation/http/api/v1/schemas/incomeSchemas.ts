import { z } from "zod";

export const createIncomeSchema = z.object({
  monthlyPlanId: z.string().uuid("Invalid monthly plan ID"),
  source: z
    .string()
    .trim()
    .min(1, "Income source is required")
    .max(120, "Income source cannot exceed 120 characters"),
  amount: z.coerce
    .number({ error: "Amount must be a valid number" })
    .positive("Income amount must be greater than zero")
    .max(999999999.99, "Amount is too large"),
});

export const updateIncomeSchema = z.object({
  source: z
    .string()
    .trim()
    .min(1, "Income source is required")
    .max(120, "Income source cannot exceed 120 characters")
    .optional(),
  amount: z.coerce
    .number({ error: "Amount must be a valid number" })
    .positive("Income amount must be greater than zero")
    .max(999999999.99, "Amount is too large")
    .optional(),
});

export const listIncomesQuerySchema = z.object({
  planId: z.string().uuid("Invalid monthly plan ID"),
});
