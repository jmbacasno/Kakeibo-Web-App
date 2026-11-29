import { z } from "zod";
import { registry } from "../registry.js";

export const fixedExpenseSchema = registry.register(
  "FixedExpense",
  z.object({
    id: z.string().uuid().openapi({ example: "00000000-0000-4000-8000-000000000001" }),
    monthlyPlanId: z.string().uuid().openapi({ example: "00000000-0000-4000-8000-000000000001" }),
    title: z.string().openapi({ example: "Apartment Rent" }),
    amount: z.number().openapi({ example: 1450 }),
    createdAt: z.string().datetime().nullable(),
    updatedAt: z.string().datetime().nullable(),
  })
);

export const fixedExpensesListDataSchema = z.object({
  fixedExpenses: z.array(fixedExpenseSchema),
});

export const fixedExpenseItemDataSchema = z.object({
  fixedExpense: fixedExpenseSchema,
});
