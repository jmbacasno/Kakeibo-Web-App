import { z } from "zod";

export const createFixedExpenseSchema = z.object({
  monthlyPlanId: z.coerce.number().int().positive("Invalid monthly plan ID"),
  title: z
    .string()
    .trim()
    .min(1, "Fixed expense title is required")
    .max(120, "Fixed expense title cannot exceed 120 characters"),
  amount: z.coerce
    .number({ error: "Amount must be a valid number" })
    .positive("Fixed expense amount must be greater than zero")
    .max(999999999.99, "Amount is too large"),
});

export const updateFixedExpenseSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Fixed expense title is required")
    .max(120, "Fixed expense title cannot exceed 120 characters")
    .optional(),
  amount: z.coerce
    .number({ error: "Amount must be a valid number" })
    .positive("Fixed expense amount must be greater than zero")
    .max(999999999.99, "Amount is too large")
    .optional(),
});

export const listFixedExpensesQuerySchema = z.object({
  planId: z.coerce.number().int().positive("Invalid monthly plan ID"),
});
