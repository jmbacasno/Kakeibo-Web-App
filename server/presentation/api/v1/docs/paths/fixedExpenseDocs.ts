import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { authSecurity, idParamsSchema } from "../registry.js";
import {
  createFixedExpenseSchema,
  listFixedExpensesQuerySchema,
  updateFixedExpenseSchema,
} from "../../schemas/fixedExpenseSchemas.js";
import {
  jsonResponse,
  messageDataSchema,
  notFoundErrorRef,
  unauthorizedErrorRef,
  validationErrorRef,
} from "../../../../docs/commonResponses.js";
import {
  fixedExpenseItemDataSchema,
  fixedExpensesListDataSchema,
} from "../responses/fixedExpenseResponses.js";

export function registerFixedExpenseDocs(registry: OpenAPIRegistry): void {
  const createFixedExpenseInput = registry.register(
    "CreateFixedExpenseInput",
    createFixedExpenseSchema.openapi({
      example: {
        monthlyPlanId: "00000000-0000-4000-8000-000000000001",
        title: "Apartment Rent",
        amount: 1450,
      },
    })
  );

  const updateFixedExpenseInput = registry.register(
    "UpdateFixedExpenseInput",
    updateFixedExpenseSchema.openapi({
      example: {
        title: "Apartment Rent & Water",
        amount: 1480,
      },
    })
  );

  registry.registerPath({
    method: "get",
    path: "/fixed-expenses",
    summary: "List fixed expenses for a monthly plan",
    tags: ["FixedExpenses"],
    security: authSecurity,
    request: {
      query: listFixedExpensesQuerySchema,
    },
    responses: {
      200: jsonResponse(fixedExpensesListDataSchema, "Fixed expenses list"),
      400: validationErrorRef,
      401: unauthorizedErrorRef,
      404: notFoundErrorRef,
    },
  });

  registry.registerPath({
    method: "post",
    path: "/fixed-expenses",
    summary: "Add a fixed expense to a monthly plan",
    tags: ["FixedExpenses"],
    security: authSecurity,
    request: {
      body: {
        required: true,
        content: { "application/json": { schema: createFixedExpenseInput } },
      },
    },
    responses: {
      201: jsonResponse(fixedExpenseItemDataSchema, "Created fixed expense"),
      400: validationErrorRef,
      401: unauthorizedErrorRef,
      404: notFoundErrorRef,
    },
  });

  registry.registerPath({
    method: "get",
    path: "/fixed-expenses/{id}",
    summary: "Get fixed expense by ID",
    tags: ["FixedExpenses"],
    security: authSecurity,
    request: {
      params: idParamsSchema,
    },
    responses: {
      200: jsonResponse(fixedExpenseItemDataSchema, "Fixed expense details"),
      400: validationErrorRef,
      401: unauthorizedErrorRef,
      404: notFoundErrorRef,
    },
  });

  registry.registerPath({
    method: "put",
    path: "/fixed-expenses/{id}",
    summary: "Update a fixed expense",
    tags: ["FixedExpenses"],
    security: authSecurity,
    request: {
      params: idParamsSchema,
      body: {
        required: true,
        content: { "application/json": { schema: updateFixedExpenseInput } },
      },
    },
    responses: {
      200: jsonResponse(fixedExpenseItemDataSchema, "Updated fixed expense"),
      400: validationErrorRef,
      401: unauthorizedErrorRef,
      404: notFoundErrorRef,
    },
  });

  registry.registerPath({
    method: "delete",
    path: "/fixed-expenses/{id}",
    summary: "Delete a fixed expense",
    tags: ["FixedExpenses"],
    security: authSecurity,
    request: {
      params: idParamsSchema,
    },
    responses: {
      200: jsonResponse(messageDataSchema, "Fixed expense deleted"),
      400: validationErrorRef,
      401: unauthorizedErrorRef,
      404: notFoundErrorRef,
    },
  });
}
