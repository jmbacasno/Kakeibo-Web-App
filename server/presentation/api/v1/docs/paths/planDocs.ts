import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { authSecurity, idParamsSchema } from "../registry.js";
import {
  createPlanSchema,
  currentPlanQuerySchema,
  updatePlanSchema,
} from "../../schemas/monthlyPlanSchemas.js";
import {
  conflictErrorRef,
  jsonResponse,
  notFoundErrorRef,
  unauthorizedErrorRef,
  validationErrorRef,
} from "../../../../docs/commonResponses.js";
import {
  currentPlanDataSchema,
  planItemDataSchema,
  plansListDataSchema,
  planSummaryDataSchema,
} from "../responses/planResponses.js";

export function registerPlanDocs(registry: OpenAPIRegistry): void {
  const createPlanInput = registry.register(
    "CreatePlanInput",
    createPlanSchema.openapi({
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

  const updatePlanInput = registry.register(
    "UpdatePlanInput",
    updatePlanSchema.openapi({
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
    path: "/plans",
    summary: "List all monthly plans for authenticated user",
    tags: ["Plans"],
    security: authSecurity,
    responses: {
      200: jsonResponse(plansListDataSchema, "Monthly plans list"),
      401: unauthorizedErrorRef,
    },
  });

  registry.registerPath({
    method: "post",
    path: "/plans",
    summary: "Create a monthly plan with Kakeibo pillar budgets, incomes, and fixed expenses",
    tags: ["Plans"],
    security: authSecurity,
    request: {
      body: {
        required: true,
        content: { "application/json": { schema: createPlanInput } },
      },
    },
    responses: {
      201: jsonResponse(planItemDataSchema, "Monthly plan created"),
      400: validationErrorRef,
      401: unauthorizedErrorRef,
      409: conflictErrorRef,
    },
  });

  registry.registerPath({
    method: "get",
    path: "/plans/current",
    summary: "Get plan for specified or current month/year",
    tags: ["Plans"],
    security: authSecurity,
    request: {
      query: currentPlanQuerySchema,
    },
    responses: {
      200: jsonResponse(currentPlanDataSchema, "Monthly plan or null"),
      400: validationErrorRef,
      401: unauthorizedErrorRef,
    },
  });

  registry.registerPath({
    method: "get",
    path: "/plans/{id}",
    summary: "Get monthly plan by ID",
    tags: ["Plans"],
    security: authSecurity,
    request: {
      params: idParamsSchema,
    },
    responses: {
      200: jsonResponse(planItemDataSchema, "Monthly plan details"),
      400: validationErrorRef,
      401: unauthorizedErrorRef,
      404: notFoundErrorRef,
    },
  });

  registry.registerPath({
    method: "put",
    path: "/plans/{id}",
    summary: "Update monthly plan savings goal, four Kakeibo pillar budgets, incomes, and fixed expenses",
    tags: ["Plans"],
    security: authSecurity,
    request: {
      params: idParamsSchema,
      body: {
        required: true,
        content: { "application/json": { schema: updatePlanInput } },
      },
    },
    responses: {
      200: jsonResponse(planItemDataSchema, "Updated monthly plan"),
      400: validationErrorRef,
      401: unauthorizedErrorRef,
      404: notFoundErrorRef,
    },
  });

  registry.registerPath({
    method: "get",
    path: "/plans/{id}/summary",
    summary: "Get financial summary and four-pillar breakdown for a monthly plan",
    tags: ["Plans"],
    security: authSecurity,
    request: {
      params: idParamsSchema,
    },
    responses: {
      200: jsonResponse(planSummaryDataSchema, "Computed monthly plan summary"),
      400: validationErrorRef,
      401: unauthorizedErrorRef,
      404: notFoundErrorRef,
    },
  });
}
