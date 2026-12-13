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
  createIncomeSchema,
  listIncomesQuerySchema,
  updateIncomeSchema,
} from "./income.schemas.js";

export const incomeSchema = z
  .object({
    id: z.string().uuid().openapi({ example: "00000000-0000-4000-8000-000000000001" }),
    monthlyPlanId: z.string().uuid().openapi({ example: "00000000-0000-4000-8000-000000000001" }),
    source: z.string().openapi({ example: "Primary Salary" }),
    amount: z.number().openapi({ example: 4500 }),
    createdAt: z.string().datetime().nullable(),
    updatedAt: z.string().datetime().nullable(),
  })
  .openapi("Income");

export const incomesListDataSchema = z.object({
  incomes: z.array(incomeSchema),
});

export const incomeItemDataSchema = z.object({
  income: incomeSchema,
});

export function registerIncomeDocs({
  registry,
  authSecurity,
  idParamsSchema,
}: V1DocsContext): void {
  registry.register("Income", incomeSchema);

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
