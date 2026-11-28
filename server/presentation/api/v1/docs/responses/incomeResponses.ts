import { z } from "zod";
import { registry } from "../registry.js";

export const incomeSchema = registry.register(
  "Income",
  z.object({
    id: z.number().int().openapi({ example: 1 }),
    monthlyPlanId: z.number().int().openapi({ example: 1 }),
    source: z.string().openapi({ example: "Primary Salary" }),
    amount: z.number().openapi({ example: 4500 }),
    createdAt: z.string().datetime().nullable(),
    updatedAt: z.string().datetime().nullable(),
  })
);

export const incomesListDataSchema = z.object({
  incomes: z.array(incomeSchema),
});

export const incomeItemDataSchema = z.object({
  income: incomeSchema,
});
