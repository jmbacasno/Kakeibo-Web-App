import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { authSecurity, idParamsSchema } from "../registry.js";
import {
  createMonthlyReflectionSchema,
  listMonthlyReflectionsQuerySchema,
  updateMonthlyReflectionSchema,
} from "../../schemas/monthlyReflectionSchemas.js";
import {
  conflictErrorRef,
  jsonResponse,
  messageDataSchema,
  notFoundErrorRef,
  unauthorizedErrorRef,
  validationErrorRef,
} from "../../../../docs/commonResponses.js";
import {
  monthlyReflectionItemDataSchema,
  monthlyReflectionsListDataSchema,
} from "../responses/monthlyReflectionResponses.js";

export function registerMonthlyReflectionDocs(registry: OpenAPIRegistry): void {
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
