import { z } from "zod";

const moneySchema = z.coerce
  .number({ error: "Amount must be a valid number" })
  .min(0, "Amount cannot be negative")
  .max(999999999.99, "Amount is too large");

const positiveMoneySchema = z.coerce
  .number({ error: "Amount must be a valid number" })
  .positive("Amount must be greater than zero")
  .max(999999999.99, "Amount is too large");

const planIncomeItemSchema = z.object({
  id: z.string().uuid("Invalid income ID").optional(),
  source: z
    .string()
    .trim()
    .min(1, "Income source is required")
    .max(120, "Income source cannot exceed 120 characters"),
  amount: positiveMoneySchema,
});

const planFixedExpenseItemSchema = z.object({
  id: z.string().uuid("Invalid fixed expense ID").optional(),
  title: z
    .string()
    .trim()
    .min(1, "Fixed expense title is required")
    .max(120, "Fixed expense title cannot exceed 120 characters"),
  amount: positiveMoneySchema,
});

export const createPlanSchema = z.object({
  month: z.coerce.number().int().min(1).max(12),
  year: z.coerce.number().int().min(2000).max(2100),
  savingsGoal: moneySchema.optional().default(0),
  needsBudget: moneySchema.optional().default(0),
  wantsBudget: moneySchema.optional().default(0),
  cultureBudget: moneySchema.optional().default(0),
  unexpectedBudget: moneySchema.optional().default(0),
  incomes: z.array(planIncomeItemSchema).optional().default([]),
  fixedExpenses: z.array(planFixedExpenseItemSchema).optional().default([]),
});

export const updatePlanSchema = z.object({
  savingsGoal: moneySchema.optional(),
  needsBudget: moneySchema.optional(),
  wantsBudget: moneySchema.optional(),
  cultureBudget: moneySchema.optional(),
  unexpectedBudget: moneySchema.optional(),
  incomes: z.array(planIncomeItemSchema).optional(),
  fixedExpenses: z.array(planFixedExpenseItemSchema).optional(),
});

export const currentPlanQuerySchema = z.object({
  month: z.coerce.number().int().min(1).max(12).optional(),
  year: z.coerce.number().int().min(2000).max(2100).optional(),
});
