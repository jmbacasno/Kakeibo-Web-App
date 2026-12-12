import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { authSecurity, idParamsSchema } from "../registry.js";
import {
  createVariableExpenseSchema,
  listVariableExpensesQuerySchema,
  updateVariableExpenseSchema,
} from "../../schemas/variableExpenseSchemas.js";
import {
  jsonResponse,
  messageDataSchema,
  notFoundErrorRef,
  unauthorizedErrorRef,
  validationErrorRef,
} from "../../../../docs/commonResponses.js";
import {
  paginatedVariableExpensesDataSchema,
  variableExpenseItemDataSchema,
} from "../responses/variableExpenseResponses.js";

export function registerVariableExpenseDocs(registry: OpenAPIRegistry): void {
  const createVariableExpenseInput = registry.register(
    "CreateVariableExpenseInput",
    createVariableExpenseSchema.openapi({
      example: {
        monthlyPlanId: "00000000-0000-4000-8000-000000000001",
        title: "Weekly neighborhood market groceries",
        amount: 42.5,
        category: "NEEDS",
        date: "2026-11-15",
        notes: "Organic produce and pantry staples",
      },
    })
  );

  const updateVariableExpenseInput = registry.register(
    "UpdateVariableExpenseInput",
    updateVariableExpenseSchema.openapi({
      example: {
        title: "Neighborhood market groceries + fruit",
        amount: 48.0,
        category: "NEEDS",
        date: "2026-11-15",
        notes: "Included seasonal fruit",
      },
    })
  );

  registry.registerPath({
    method: "get",
    path: "/variable-expenses",
    summary: "List paginated, filtered, and sorted variable expenses",
    tags: ["VariableExpenses"],
    security: authSecurity,
    request: {
      query: listVariableExpensesQuerySchema,
    },
    responses: {
      200: jsonResponse(paginatedVariableExpensesDataSchema, "Paginated variable expenses"),
      400: validationErrorRef,
      401: unauthorizedErrorRef,
    },
  });

  registry.registerPath({
    method: "post",
    path: "/variable-expenses",
    summary: "Record a variable expense in one of the four Kakeibo categories",
    tags: ["VariableExpenses"],
    security: authSecurity,
    request: {
      body: {
        required: true,
        content: { "application/json": { schema: createVariableExpenseInput } },
      },
    },
    responses: {
      201: jsonResponse(variableExpenseItemDataSchema, "Created variable expense"),
      400: validationErrorRef,
      401: unauthorizedErrorRef,
      404: notFoundErrorRef,
    },
  });

  registry.registerPath({
    method: "get",
    path: "/variable-expenses/{id}",
    summary: "Get variable expense by ID",
    tags: ["VariableExpenses"],
    security: authSecurity,
    request: {
      params: idParamsSchema,
    },
    responses: {
      200: jsonResponse(variableExpenseItemDataSchema, "Variable expense details"),
      400: validationErrorRef,
      401: unauthorizedErrorRef,
      404: notFoundErrorRef,
    },
  });

  registry.registerPath({
    method: "put",
    path: "/variable-expenses/{id}",
    summary: "Update an existing variable expense",
    tags: ["VariableExpenses"],
    security: authSecurity,
    request: {
      params: idParamsSchema,
      body: {
        required: true,
        content: { "application/json": { schema: updateVariableExpenseInput } },
      },
    },
    responses: {
      200: jsonResponse(variableExpenseItemDataSchema, "Updated variable expense"),
      400: validationErrorRef,
      401: unauthorizedErrorRef,
      404: notFoundErrorRef,
    },
  });

  registry.registerPath({
    method: "delete",
    path: "/variable-expenses/{id}",
    summary: "Delete a variable expense",
    tags: ["VariableExpenses"],
    security: authSecurity,
    request: {
      params: idParamsSchema,
    },
    responses: {
      200: jsonResponse(messageDataSchema, "Variable expense deleted"),
      400: validationErrorRef,
      401: unauthorizedErrorRef,
      404: notFoundErrorRef,
    },
  });
}
