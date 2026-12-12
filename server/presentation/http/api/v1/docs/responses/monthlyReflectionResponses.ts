import { z } from "zod";
import { REFLECTION_STATUSES } from "../../../../../../domain/valueObjects/reflectionStatus.js";
import { registry } from "../registry.js";

export const monthlyReflectionSchema = registry.register(
  "MonthlyReflection",
  z.object({
    id: z.string().uuid().openapi({ example: "00000000-0000-4000-8000-000000000001" }),
    monthlyPlanId: z.string().uuid().openapi({ example: "00000000-0000-4000-8000-000000000001" }),
    status: z.enum(REFLECTION_STATUSES).openapi({ example: "COMPLETED" }),
    completedAt: z.string().datetime().nullable(),
    incomeNote: z
      .string()
      .nullable()
      .openapi({ example: "Received base salary and small freelance bonus." }),
    savingsNote: z
      .string()
      .nullable()
      .openapi({ example: "Met the monthly savings goal right after payday." }),
    spendingNote: z
      .string()
      .nullable()
      .openapi({ example: "Groceries stayed under budget; dining out was slightly high." }),
    improvementNote: z
      .string()
      .nullable()
      .openapi({ example: "Cook at home twice more per week next month." }),
    totalIncome: z.number().nullable().openapi({ example: 4500 }),
    totalFixedExpenses: z.number().nullable().openapi({ example: 1450 }),
    needsSpent: z.number().nullable().openapi({ example: 980 }),
    wantsSpent: z.number().nullable().openapi({ example: 350 }),
    cultureSpent: z.number().nullable().openapi({ example: 120 }),
    unexpectedSpent: z.number().nullable().openapi({ example: 80 }),
    actualSavings: z.number().nullable().openapi({ example: 1520 }),
    createdAt: z.string().datetime().nullable(),
    updatedAt: z.string().datetime().nullable(),
    month: z.number().int().nullable().openapi({ example: 11 }),
    year: z.number().int().nullable().openapi({ example: 2026 }),
  })
);

export const monthlyReflectionsListDataSchema = z.object({
  reflections: z.array(monthlyReflectionSchema),
});

export const monthlyReflectionItemDataSchema = z.object({
  reflection: monthlyReflectionSchema,
});
