import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { authSecurity, idParamsSchema } from "../registry.js";
import {
  createIncomeSchema,
  listIncomesQuerySchema,
  updateIncomeSchema,
} from "../../schemas/incomeSchemas.js";
import {
  jsonResponse,
  messageDataSchema,
  notFoundErrorRef,
  unauthorizedErrorRef,
  validationErrorRef,
} from "../../../../docs/commonResponses.js";
import { incomeItemDataSchema, incomesListDataSchema } from "../responses/incomeResponses.js";

export function registerIncomeDocs(registry: OpenAPIRegistry): void {
  const createIncomeInput = registry.register(
    "CreateIncomeInput",
    createIncomeSchema.openapi({
      example: {
        monthlyPlanId: "00000000-0000-4000-8000-000000000001",
        source: "Primary Salary",
        amount: 4500,
      },
    })
  );

  const updateIncomeInput = registry.register(
    "UpdateIncomeInput",
    updateIncomeSchema.openapi({
      example: {
        source: "Primary Salary (Adjusted)",
        amount: 4650,
      },
    })
  );

  registry.registerPath({
    method: "get",
    path: "/incomes",
    summary: "List incomes for a monthly plan",
    tags: ["Incomes"],
    security: authSecurity,
    request: {
      query: listIncomesQuerySchema,
    },
    responses: {
      200: jsonResponse(incomesListDataSchema, "Incomes list"),
      400: validationErrorRef,
      401: unauthorizedErrorRef,
      404: notFoundErrorRef,
    },
  });

  registry.registerPath({
    method: "post",
    path: "/incomes",
    summary: "Add an income entry to a monthly plan",
    tags: ["Incomes"],
    security: authSecurity,
    request: {
      body: {
        required: true,
        content: { "application/json": { schema: createIncomeInput } },
      },
    },
    responses: {
      201: jsonResponse(incomeItemDataSchema, "Created income"),
      400: validationErrorRef,
      401: unauthorizedErrorRef,
      404: notFoundErrorRef,
    },
  });

  registry.registerPath({
    method: "get",
    path: "/incomes/{id}",
    summary: "Get income entry by ID",
    tags: ["Incomes"],
    security: authSecurity,
    request: {
      params: idParamsSchema,
    },
    responses: {
      200: jsonResponse(incomeItemDataSchema, "Income details"),
      400: validationErrorRef,
      401: unauthorizedErrorRef,
      404: notFoundErrorRef,
    },
  });

  registry.registerPath({
    method: "put",
    path: "/incomes/{id}",
    summary: "Update an income entry",
    tags: ["Incomes"],
    security: authSecurity,
    request: {
      params: idParamsSchema,
      body: {
        required: true,
        content: { "application/json": { schema: updateIncomeInput } },
      },
    },
    responses: {
      200: jsonResponse(incomeItemDataSchema, "Updated income"),
      400: validationErrorRef,
      401: unauthorizedErrorRef,
      404: notFoundErrorRef,
    },
  });

  registry.registerPath({
    method: "delete",
    path: "/incomes/{id}",
    summary: "Delete an income entry",
    tags: ["Incomes"],
    security: authSecurity,
    request: {
      params: idParamsSchema,
    },
    responses: {
      200: jsonResponse(messageDataSchema, "Income deleted"),
      400: validationErrorRef,
      401: unauthorizedErrorRef,
      404: notFoundErrorRef,
    },
  });
}
