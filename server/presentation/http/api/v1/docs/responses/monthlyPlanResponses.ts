import { z } from "zod";
import { registry } from "../registry.js";
import { planSummarySchema } from "../../../../docs/commonResponses.js";
import { fixedExpenseSchema } from "./fixedExpenseResponses.js";
import { incomeSchema } from "./incomeResponses.js";

export const monthlyPlanSchema = registry.register(
  "MonthlyPlan",
  z.object({
    id: z.string().uuid().openapi({ example: "00000000-0000-4000-8000-000000000001" }),
    userId: z.string().uuid().openapi({ example: "00000000-0000-4000-8000-000000000001" }),
    month: z.number().int().openapi({ example: 11 }),
    year: z.number().int().openapi({ example: 2026 }),
    savingsGoal: z.number().openapi({ example: 800 }),
    needsBudget: z.number().openapi({ example: 1200 }),
    wantsBudget: z.number().openapi({ example: 400 }),
    cultureBudget: z.number().openapi({ example: 200 }),
    unexpectedBudget: z.number().openapi({ example: 250 }),
    createdAt: z.string().datetime().nullable(),
    updatedAt: z.string().datetime().nullable(),
    incomes: z.array(incomeSchema),
    fixedExpenses: z.array(fixedExpenseSchema),
  })
);

export const monthlyPlansListDataSchema = z.object({
  plans: z.array(monthlyPlanSchema),
});

export const monthlyPlanItemDataSchema = z.object({
  plan: monthlyPlanSchema,
});

export const currentMonthlyPlanDataSchema = z.object({
  plan: monthlyPlanSchema.nullable(),
});

export const monthlyPlanSummaryDataSchema = z.object({
  summary: planSummarySchema,
});
