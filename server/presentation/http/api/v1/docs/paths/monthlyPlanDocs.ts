import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { authSecurity, idParamsSchema } from "../registry.js";
import {
  createMonthlyPlanSchema,
  currentMonthlyPlanQuerySchema,
  updateMonthlyPlanSchema,
} from "../../schemas/monthlyPlanSchemas.js";
import {
  conflictErrorRef,
  jsonResponse,
  notFoundErrorRef,
  unauthorizedErrorRef,
  validationErrorRef,
} from "../../../../docs/commonResponses.js";
import {
  currentMonthlyPlanDataSchema,
  monthlyPlanItemDataSchema,
  monthlyPlansListDataSchema,
  monthlyPlanSummaryDataSchema,
} from "../responses/monthlyPlanResponses.js";

export function registerMonthlyPlanDocs(registry: OpenAPIRegistry): void {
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
