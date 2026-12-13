import { z } from "zod";
import { KAKEIBO_CATEGORIES } from "../../../../../domain/valueObjects/kakeiboCategory.js";
import {
  conflictErrorRef,
  jsonResponse,
  notFoundErrorRef,
  unauthorizedErrorRef,
  validationErrorRef,
} from "../../../docs/commonResponses.js";
import { fixedExpenseSchema } from "../fixedExpenses/fixedExpense.docs.js";
import { incomeSchema } from "../incomes/income.docs.js";
import type { V1DocsContext } from "../openapi.js";
import {
  createMonthlyPlanSchema,
  currentMonthlyPlanQuerySchema,
  updateMonthlyPlanSchema,
} from "./monthlyPlan.schemas.js";

export const categoryBreakdownItemSchema = z
  .object({
    category: z.enum(KAKEIBO_CATEGORIES),
    categoryName: z.string().openapi({ example: "Needs" }),
    allocatedAmount: z.number(),
    actualSpent: z.number(),
    remainingBudget: z.number(),
    utilizationPercent: z.number(),
    isOverBudget: z.boolean(),
    hasZeroAllocation: z.boolean(),
  })
  .openapi("CategoryBreakdownItem");

export const planSummarySchema = z
  .object({
    totalIncome: z.number().openapi({ example: 4500 }),
    totalFixedExpenses: z.number().openapi({ example: 1450 }),
    savingsGoal: z.number().openapi({ example: 800 }),
    availableForVariables: z.number().openapi({ example: 2250 }),
    totalAllocatedBudget: z.number().openapi({ example: 2050 }),
    totalVariableExpenses: z.number().openapi({ example: 1850 }),
    totalExpenses: z.number().openapi({ example: 3300 }),
    actualSavings: z.number().openapi({ example: 1200 }),
    savingsProgressPercent: z.number().openapi({ example: 150 }),
    remainingBudget: z.number().openapi({ example: 200 }),
    allocationDifference: z.number().openapi({ example: -200 }),
    allocationExceedsAvailable: z.boolean().openapi({ example: false }),
    overallUtilizationPercent: z.number().openapi({ example: 90.2 }),
    categoryBreakdown: z.array(categoryBreakdownItemSchema),
  })
  .openapi("PlanSummary");

export const monthlyPlanSchema = z
  .object({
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
  .openapi("MonthlyPlan");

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

export function registerMonthlyPlanDocs({
  registry,
  authSecurity,
  idParamsSchema,
}: V1DocsContext): void {
  registry.register("CategoryBreakdownItem", categoryBreakdownItemSchema);
  registry.register("PlanSummary", planSummarySchema);
  registry.register("MonthlyPlan", monthlyPlanSchema);

  const createMonthlyPlanInput = registry.register(
    "CreateMonthlyPlanInput",
    createMonthlyPlanSchema.openapi({
      example: {
        month: 11,
        year: 2026,
        savingsGoal: 800,
        needsBudget: 1200,
        wantsBudget: 400,
        cultureBudget: 200,
        unexpectedBudget: 250,
        incomes: [{ source: "Primary Salary", amount: 4500 }],
        fixedExpenses: [{ title: "Rent", amount: 1450 }],
      },
    })
  );

  const updateMonthlyPlanInput = registry.register(
    "UpdateMonthlyPlanInput",
    updateMonthlyPlanSchema.openapi({
      example: {
        savingsGoal: 900,
        needsBudget: 1250,
        wantsBudget: 350,
        cultureBudget: 200,
        unexpectedBudget: 250,
      },
    })
  );

  registry.registerPath({
    method: "get",
    path: "/monthly-plans",
    summary: "List all monthly plans for authenticated user",
    tags: ["MonthlyPlans"],
    security: authSecurity,
    responses: {
      200: jsonResponse(monthlyPlansListDataSchema, "Monthly plans list"),
      401: unauthorizedErrorRef,
    },
  });

  registry.registerPath({
    method: "post",
    path: "/monthly-plans",
    summary: "Create a monthly plan with Kakeibo pillar budgets, incomes, and fixed expenses",
    tags: ["MonthlyPlans"],
    security: authSecurity,
    request: {
      body: {
        required: true,
        content: { "application/json": { schema: createMonthlyPlanInput } },
      },
    },
    responses: {
      201: jsonResponse(monthlyPlanItemDataSchema, "Monthly plan created"),
      400: validationErrorRef,
      401: unauthorizedErrorRef,
      409: conflictErrorRef,
    },
  });

  registry.registerPath({
    method: "get",
    path: "/monthly-plans/current",
    summary: "Get plan for specified or current month/year",
    tags: ["MonthlyPlans"],
    security: authSecurity,
    request: {
      query: currentMonthlyPlanQuerySchema,
    },
    responses: {
      200: jsonResponse(currentMonthlyPlanDataSchema, "Monthly plan or null"),
      400: validationErrorRef,
      401: unauthorizedErrorRef,
    },
  });

  registry.registerPath({
    method: "get",
    path: "/monthly-plans/{id}",
    summary: "Get monthly plan by ID",
    tags: ["MonthlyPlans"],
    security: authSecurity,
    request: {
      params: idParamsSchema,
    },
    responses: {
      200: jsonResponse(monthlyPlanItemDataSchema, "Monthly plan details"),
      400: validationErrorRef,
      401: unauthorizedErrorRef,
      404: notFoundErrorRef,
    },
  });

  registry.registerPath({
    method: "put",
    path: "/monthly-plans/{id}",
    summary: "Update monthly plan savings goal, four Kakeibo pillar budgets, incomes, and fixed expenses",
    tags: ["MonthlyPlans"],
    security: authSecurity,
    request: {
      params: idParamsSchema,
      body: {
        required: true,
        content: { "application/json": { schema: updateMonthlyPlanInput } },
      },
    },
    responses: {
      200: jsonResponse(monthlyPlanItemDataSchema, "Updated monthly plan"),
      400: validationErrorRef,
      401: unauthorizedErrorRef,
      404: notFoundErrorRef,
    },
  });

  registry.registerPath({
    method: "get",
    path: "/monthly-plans/{id}/summary",
    summary: "Get financial summary and four-pillar breakdown for a monthly plan",
    tags: ["MonthlyPlans"],
    security: authSecurity,
    request: {
      params: idParamsSchema,
    },
    responses: {
      200: jsonResponse(monthlyPlanSummaryDataSchema, "Computed monthly plan summary"),
      400: validationErrorRef,
      401: unauthorizedErrorRef,
      404: notFoundErrorRef,
    },
  });
}
