import { z } from "zod";
import { KAKEIBO_CATEGORIES } from "../../../../../../domain/valueObjects/kakeiboCategory.js";
import { registry } from "../registry.js";
import { paginationMetaSchema } from "../../../../docs/commonResponses.js";

export const variableExpenseSchema = registry.register(
  "VariableExpense",
  z.object({
    id: z.string().uuid().openapi({ example: "00000000-0000-4000-8000-000000000001" }),
    monthlyPlanId: z.string().uuid().openapi({ example: "00000000-0000-4000-8000-000000000001" }),
    title: z.string().openapi({ example: "Weekly neighborhood market groceries" }),
    amount: z.number().openapi({ example: 42.5 }),
    category: z.enum(KAKEIBO_CATEGORIES).openapi({ example: "NEEDS" }),
    categoryLabel: z.string().openapi({ example: "Needs" }),
    date: z.string().date().openapi({ example: "2026-11-15" }),
    notes: z
      .string()
      .nullable()
      .openapi({ example: "Organic produce and pantry staples" }),
    createdAt: z.string().datetime().nullable(),
    updatedAt: z.string().datetime().nullable(),
  })
);

export const paginatedVariableExpensesDataSchema = z.object({
  expenses: z.array(variableExpenseSchema),
  pagination: paginationMetaSchema,
  summary: z.object({
    totalAmount: z.number().openapi({ example: 425.5 }),
    byCategory: z.object({
      NEEDS: z.number().openapi({ example: 220 }),
      WANTS: z.number().openapi({ example: 110.5 }),
      CULTURE: z.number().openapi({ example: 55 }),
      UNEXPECTED: z.number().openapi({ example: 40 }),
    }),
  }),
});

export const variableExpenseItemDataSchema = z.object({
  expense: variableExpenseSchema,
});
