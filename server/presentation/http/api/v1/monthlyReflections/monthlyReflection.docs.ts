import { z } from "zod";
import { REFLECTION_STATUSES } from "../../../../../domain/valueObjects/reflectionStatus.js";
import {
  conflictErrorRef,
  jsonResponse,
  messageDataSchema,
  notFoundErrorRef,
  unauthorizedErrorRef,
  validationErrorRef,
} from "../../../docs/commonResponses.js";
import type { V1DocsContext } from "../openapi.js";
import {
  createMonthlyReflectionSchema,
  listMonthlyReflectionsQuerySchema,
  updateMonthlyReflectionSchema,
} from "./monthlyReflection.schemas.js";

export const monthlyReflectionSchema = z
  .object({
    id: z.string().uuid().openapi({ example: "00000000-0000-4000-8000-000000000001" }),
    monthlyPlanId: z.string().uuid().openapi({ example: "00000000-0000-4000-8000-000000000001" }),
    status: z.enum(REFLECTION_STATUSES).openapi({ example: "COMPLETED" }),
    completedAt: z.string().datetime().nullable(),
    incomeNote: z
      .string()
      .nullable()
      .openapi({ example: "Received base salary and small freelance bonus." }),
    savingsNote: z
      .string()
      .nullable()
      .openapi({ example: "Met the monthly savings goal right after payday." }),
    spendingNote: z
      .string()
      .nullable()
      .openapi({ example: "Groceries stayed under budget; dining out was slightly high." }),
    improvementNote: z
      .string()
      .nullable()
      .openapi({ example: "Cook at home twice more per week next month." }),
    totalIncome: z.number().nullable().openapi({ example: 4500 }),
    totalFixedExpenses: z.number().nullable().openapi({ example: 1450 }),
    needsSpent: z.number().nullable().openapi({ example: 980 }),
    wantsSpent: z.number().nullable().openapi({ example: 350 }),
    cultureSpent: z.number().nullable().openapi({ example: 120 }),
    unexpectedSpent: z.number().nullable().openapi({ example: 80 }),
    actualSavings: z.number().nullable().openapi({ example: 1520 }),
    createdAt: z.string().datetime().nullable(),
    updatedAt: z.string().datetime().nullable(),
    month: z.number().int().nullable().openapi({ example: 11 }),
    year: z.number().int().nullable().openapi({ example: 2026 }),
  })
  .openapi("MonthlyReflection");

export const monthlyReflectionsListDataSchema = z.object({
  reflections: z.array(monthlyReflectionSchema),
});

export const monthlyReflectionItemDataSchema = z.object({
  reflection: monthlyReflectionSchema,
});

export function registerMonthlyReflectionDocs({
  registry,
  authSecurity,
  idParamsSchema,
}: V1DocsContext): void {
  registry.register("MonthlyReflection", monthlyReflectionSchema);

  const createMonthlyReflectionInput = registry.register(
    "CreateMonthlyReflectionInput",
    createMonthlyReflectionSchema.openapi({
      example: {
        monthlyPlanId: "00000000-0000-4000-8000-000000000001",
        status: "DRAFT",
        incomeNote: "Base salary and freelance design project.",
        savingsNote: "Transferred savings target immediately after payday.",
        spendingNote: "Wants category ran slightly over due to dining out.",
        improvementNote: "Set a weekly dining limit next month.",
      },
    })
  );

  const updateMonthlyReflectionInput = registry.register(
    "UpdateMonthlyReflectionInput",
    updateMonthlyReflectionSchema.openapi({
      example: {
        status: "COMPLETED",
        incomeNote: "Base salary and freelance design project.",
        savingsNote: "Transferred savings target immediately after payday.",
        spendingNote: "Trimmed dining out by 15% in the final week.",
        improvementNote: "Carry the same four-pillar split into next month.",
      },
    })
  );

  registry.registerPath({
    method: "get",
    path: "/monthly-reflections",
    summary: "List monthly reflections",
    tags: ["MonthlyReflections"],
    security: authSecurity,
    request: {
      query: listMonthlyReflectionsQuerySchema,
    },
    responses: {
      200: jsonResponse(monthlyReflectionsListDataSchema, "Monthly reflections list"),
      400: validationErrorRef,
      401: unauthorizedErrorRef,
    },
  });

  registry.registerPath({
    method: "post",
    path: "/monthly-reflections",
    summary: "Create month-end reflection (one per monthly plan)",
    tags: ["MonthlyReflections"],
    security: authSecurity,
    request: {
      body: {
        required: true,
        content: { "application/json": { schema: createMonthlyReflectionInput } },
      },
    },
    responses: {
      201: jsonResponse(monthlyReflectionItemDataSchema, "Created monthly reflection"),
      400: validationErrorRef,
      401: unauthorizedErrorRef,
      404: notFoundErrorRef,
      409: conflictErrorRef,
    },
  });

  registry.registerPath({
    method: "get",
    path: "/monthly-reflections/{id}",
    summary: "Get monthly reflection by ID",
    tags: ["MonthlyReflections"],
    security: authSecurity,
    request: {
      params: idParamsSchema,
    },
    responses: {
      200: jsonResponse(monthlyReflectionItemDataSchema, "Monthly reflection details"),
      400: validationErrorRef,
      401: unauthorizedErrorRef,
      404: notFoundErrorRef,
    },
  });

  registry.registerPath({
    method: "put",
    path: "/monthly-reflections/{id}",
    summary: "Update a monthly reflection (and capture or clear snapshot by status)",
    tags: ["MonthlyReflections"],
    security: authSecurity,
    request: {
      params: idParamsSchema,
      body: {
        required: true,
        content: { "application/json": { schema: updateMonthlyReflectionInput } },
      },
    },
    responses: {
      200: jsonResponse(monthlyReflectionItemDataSchema, "Updated monthly reflection"),
      400: validationErrorRef,
      401: unauthorizedErrorRef,
      404: notFoundErrorRef,
    },
  });

  registry.registerPath({
    method: "delete",
    path: "/monthly-reflections/{id}",
    summary: "Delete a monthly reflection",
    tags: ["MonthlyReflections"],
    security: authSecurity,
    request: {
      params: idParamsSchema,
    },
    responses: {
      200: jsonResponse(messageDataSchema, "Monthly reflection deleted"),
      400: validationErrorRef,
      401: unauthorizedErrorRef,
      404: notFoundErrorRef,
    },
  });
}
