import { z } from "zod";
import { KAKEIBO_CATEGORIES } from "../../../../../../domain/valueObjects/kakeiboCategory.js";
import { registry } from "../registry.js";
import { planSummarySchema } from "../../../../docs/commonResponses.js";
import { variableExpenseSchema } from "./variableExpenseResponses.js";
import { monthlyPlanSchema } from "./monthlyPlanResponses.js";
import { monthlyReflectionSchema } from "./monthlyReflectionResponses.js";

export const availableMonthItemSchema = registry.register(
  "AvailableMonthItem",
  z.object({
    id: z.string().uuid().openapi({ example: "00000000-0000-4000-8000-000000000001" }),
    month: z.number().int().openapi({ example: 11 }),
    year: z.number().int().openapi({ example: 2026 }),
  })
);

export const dashboardPlanSummarySchema = registry.register(
  "DashboardPlanSummary",
  planSummarySchema.omit({ categoryBreakdown: true })
);

export const categoryBreakdownEntrySchema = registry.register(
  "CategoryBreakdownEntry",
  z.object({
    category: z.enum(KAKEIBO_CATEGORIES),
    budgetAllocated: z.number().openapi({ example: 800 }),
    spentAmount: z.number().openapi({ example: 640 }),
    remainingAmount: z.number().openapi({ example: 160 }),
    spentRatio: z.number().openapi({ example: 0.8 }),
  })
);

export const categorySpendingItemSchema = z.object({
  category: z.enum(KAKEIBO_CATEGORIES),
  spentAmount: z.number().openapi({ example: 42.5 }),
});

export const dailySpendingItemSchema = registry.register(
  "DailySpendingItem",
  z.object({
    day: z.number().int().openapi({ example: 15 }),
    date: z.string().openapi({ example: "2026-11-15" }),
    totalAmount: z.number().openapi({ example: 42.5 }),
    cumulativeAmount: z.number().openapi({ example: 320.75 }),
    expenseCount: z.number().int().openapi({ example: 2 }),
    spendingByCategory: z.array(categorySpendingItemSchema),
  })
);

export const weeklySpendingItemSchema = registry.register(
  "WeeklySpendingItem",
  z.object({
    week: z.number().int().openapi({ example: 1 }),
    dateFrom: z.string().openapi({ example: "2026-11-01" }),
    dateTo: z.string().openapi({ example: "2026-11-07" }),
    totalAmount: z.number().openapi({ example: 185.0 }),
    cumulativeAmount: z.number().openapi({ example: 185.0 }),
    expenseCount: z.number().int().openapi({ example: 4 }),
    spendingByCategory: z.array(categorySpendingItemSchema),
  })
);

export const dashboardDataSchema = registry.register(
  "DashboardData",
  z.object({
    month: z.number().int().openapi({ example: 11 }),
    year: z.number().int().openapi({ example: 2026 }),
    hasPlan: z.boolean().openapi({ example: true }),
    plan: monthlyPlanSchema.nullable().optional(),
    planSummary: dashboardPlanSummarySchema.nullable().optional(),
    categoryBreakdown: z.array(categoryBreakdownEntrySchema).optional(),
    dailySpending: z.array(dailySpendingItemSchema).optional(),
    weeklySpending: z.array(weeklySpendingItemSchema).optional(),
    topVariableExpenses: z.array(variableExpenseSchema).optional(),
    recentVariableExpenses: z.array(variableExpenseSchema).optional(),
    reflection: monthlyReflectionSchema.nullable().optional(),
    previousMonthReflection: monthlyReflectionSchema.nullable().optional(),
    previousMonthPlanSummary: dashboardPlanSummarySchema.nullable().optional(),
    availableMonths: z.array(availableMonthItemSchema).optional(),
  })
);
