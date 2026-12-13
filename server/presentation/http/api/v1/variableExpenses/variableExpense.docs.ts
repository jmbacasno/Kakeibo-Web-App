import { z } from "zod";
import { KAKEIBO_CATEGORIES } from "../../../../../domain/valueObjects/kakeiboCategory.js";
import {
  jsonResponse,
  messageDataSchema,
  notFoundErrorRef,
  paginationMetaSchema,
  unauthorizedErrorRef,
  validationErrorRef,
} from "../../../docs/commonResponses.js";
import type { V1DocsContext } from "../openapi.js";
import {
  createVariableExpenseSchema,
  listVariableExpensesQuerySchema,
  updateVariableExpenseSchema,
} from "./variableExpense.schemas.js";

export const variableExpenseSchema = z
  .object({
    id: z.string().uuid().openapi({ example: "00000000-0000-4000-8000-000000000001" }),
    monthlyPlanId: z.string().uuid().openapi({ example: "00000000-0000-4000-8000-000000000001" }),
    title: z.string().openapi({ example: "Weekly neighborhood market groceries" }),
    amount: z.number().openapi({ example: 42.5 }),
    category: z.enum(KAKEIBO_CATEGORIES).openapi({ example: "NEEDS" }),
    categoryLabel: z.string().openapi({ example: "Needs" }),
    date: z.string().date().openapi({ example: "2026-11-15" }),
    notes: z
      .string()
      .nullable()
      .openapi({ example: "Organic produce and pantry staples" }),
    createdAt: z.string().datetime().nullable(),
    updatedAt: z.string().datetime().nullable(),
  })
  .openapi("VariableExpense");

export const paginatedVariableExpensesDataSchema = z.object({
  expenses: z.array(variableExpenseSchema),
  pagination: paginationMetaSchema,
  summary: z.object({
    totalAmount: z.number().openapi({ example: 425.5 }),
    byCategory: z.object({
      NEEDS: z.number().openapi({ example: 220 }),
      WANTS: z.number().openapi({ example: 110.5 }),
      CULTURE: z.number().openapi({ example: 55 }),
      UNEXPECTED: z.number().openapi({ example: 40 }),
    }),
  }),
});

export const variableExpenseItemDataSchema = z.object({
  expense: variableExpenseSchema,
});

export function registerVariableExpenseDocs({
  registry,
  authSecurity,
  idParamsSchema,
}: V1DocsContext): void {
  registry.register("VariableExpense", variableExpenseSchema);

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
