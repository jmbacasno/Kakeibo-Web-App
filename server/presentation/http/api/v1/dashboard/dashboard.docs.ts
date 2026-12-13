import { z } from "zod";
import { KAKEIBO_CATEGORIES } from "../../../../../domain/valueObjects/kakeiboCategory.js";
import {
  jsonResponse,
  unauthorizedErrorRef,
  validationErrorRef,
} from "../../../docs/commonResponses.js";
import {
  monthlyPlanSchema,
  planSummarySchema,
} from "../monthlyPlans/monthlyPlan.docs.js";
import { monthlyReflectionSchema } from "../monthlyReflections/monthlyReflection.docs.js";
import type { V1DocsContext } from "../openapi.js";
import { variableExpenseSchema } from "../variableExpenses/variableExpense.docs.js";
import { dashboardQuerySchema } from "./dashboard.schemas.js";

export const availableMonthItemSchema = z
  .object({
    id: z.string().uuid().openapi({ example: "00000000-0000-4000-8000-000000000001" }),
    month: z.number().int().openapi({ example: 11 }),
    year: z.number().int().openapi({ example: 2026 }),
  })
  .openapi("AvailableMonthItem");

export const dashboardPlanSummarySchema = planSummarySchema
  .omit({ categoryBreakdown: true })
  .openapi("DashboardPlanSummary");

export const categoryBreakdownEntrySchema = z
  .object({
    category: z.enum(KAKEIBO_CATEGORIES),
    budgetAllocated: z.number().openapi({ example: 800 }),
    spentAmount: z.number().openapi({ example: 640 }),
    remainingAmount: z.number().openapi({ example: 160 }),
    spentRatio: z.number().openapi({ example: 0.8 }),
  })
  .openapi("CategoryBreakdownEntry");

export const categorySpendingItemSchema = z.object({
  category: z.enum(KAKEIBO_CATEGORIES),
  spentAmount: z.number().openapi({ example: 42.5 }),
});

export const dailySpendingItemSchema = z
  .object({
    day: z.number().int().openapi({ example: 15 }),
    date: z.string().openapi({ example: "2026-11-15" }),
    totalAmount: z.number().openapi({ example: 42.5 }),
    cumulativeAmount: z.number().openapi({ example: 320.75 }),
    expenseCount: z.number().int().openapi({ example: 2 }),
    spendingByCategory: z.array(categorySpendingItemSchema),
  })
  .openapi("DailySpendingItem");

export const weeklySpendingItemSchema = z
  .object({
    week: z.number().int().openapi({ example: 1 }),
    dateFrom: z.string().openapi({ example: "2026-11-01" }),
    dateTo: z.string().openapi({ example: "2026-11-07" }),
    totalAmount: z.number().openapi({ example: 185.0 }),
    cumulativeAmount: z.number().openapi({ example: 185.0 }),
    expenseCount: z.number().int().openapi({ example: 4 }),
    spendingByCategory: z.array(categorySpendingItemSchema),
  })
  .openapi("WeeklySpendingItem");

export const dashboardDataSchema = z
  .object({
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
  .openapi("DashboardData");

export function registerDashboardDocs({ registry, authSecurity }: V1DocsContext): void {
  registry.register("AvailableMonthItem", availableMonthItemSchema);
  registry.register("DashboardPlanSummary", dashboardPlanSummarySchema);
  registry.register("CategoryBreakdownEntry", categoryBreakdownEntrySchema);
  registry.register("DailySpendingItem", dailySpendingItemSchema);
  registry.register("WeeklySpendingItem", weeklySpendingItemSchema);
  registry.register("DashboardData", dashboardDataSchema);

  registry.registerPath({
    method: "get",
    path: "/dashboard",
    summary: "Fetch selective monthly dashboard metrics and Kakeibo analytics",
    description:
      "Returns base period context (`month`, `year`, `hasPlan`) plus only the sections specified in the comma-separated `include` query parameter (or all sections when `include` is omitted).",
    tags: ["Dashboard"],
    security: authSecurity,
    request: {
      query: dashboardQuerySchema,
    },
    responses: {
      200: jsonResponse(dashboardDataSchema, "Dashboard summary payload"),
      400: validationErrorRef,
      401: unauthorizedErrorRef,
    },
  });
}
