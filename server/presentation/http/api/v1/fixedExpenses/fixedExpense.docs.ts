import { z } from "zod";
import {
  jsonResponse,
  messageDataSchema,
  notFoundErrorRef,
  unauthorizedErrorRef,
  validationErrorRef,
} from "../../../docs/commonResponses.js";
import type { V1DocsContext } from "../openapi.js";
import {
  createFixedExpenseSchema,
  listFixedExpensesQuerySchema,
  updateFixedExpenseSchema,
} from "./fixedExpense.schemas.js";

export const fixedExpenseSchema = z
  .object({
    id: z.string().uuid().openapi({ example: "00000000-0000-4000-8000-000000000001" }),
    monthlyPlanId: z.string().uuid().openapi({ example: "00000000-0000-4000-8000-000000000001" }),
    title: z.string().openapi({ example: "Apartment Rent" }),
    amount: z.number().openapi({ example: 1450 }),
    createdAt: z.string().datetime().nullable(),
    updatedAt: z.string().datetime().nullable(),
  })
  .openapi("FixedExpense");

export const fixedExpensesListDataSchema = z.object({
  fixedExpenses: z.array(fixedExpenseSchema),
});

export const fixedExpenseItemDataSchema = z.object({
  fixedExpense: fixedExpenseSchema,
});

export function registerFixedExpenseDocs({
  registry,
  authSecurity,
  idParamsSchema,
}: V1DocsContext): void {
  registry.register("FixedExpense", fixedExpenseSchema);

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
