import {
  extendZodWithOpenApi,
  OpenAPIRegistry,
  ResponseConfig,
} from "@asteasolutions/zod-to-openapi";
import { z } from "zod";
import { KAKEIBO_CATEGORIES } from "../../../domain/valueObjects/kakeiboCategory.js";

extendZodWithOpenApi(z);

export const apiErrorSchema = z
  .object({
    success: z.boolean().openapi({ example: false }),
    code: z.string().openapi({ example: "VALIDATION_FAILED" }),
    message: z.string().openapi({ example: "Validation failed." }),
    error: z.string().openapi({ example: "Validation failed." }),
    details: z.unknown().nullable().optional(),
  })
  .openapi("ApiError");

export const messageDataSchema = z
  .object({
    message: z.string().openapi({ example: "Operation completed." }),
  })
  .openapi("MessageData");

export const healthDataSchema = z
  .object({
    status: z.string().openapi({ example: "ok" }),
    service: z.string().openapi({ example: "kakeibo-api" }),
    timestamp: z.string().datetime(),
  })
  .openapi("HealthData");

export const categoryBreakdownItemSchema = z
  .object({
    category: z.enum(KAKEIBO_CATEGORIES),
    categoryName: z.string().openapi({ example: "Needs" }),
    allocatedAmount: z.number(),
    actualSpent: z.number(),
    remainingBudget: z.number(),
    utilizationPercent: z.number(),
    isOverBudget: z.boolean(),
    hasZeroAllocation: z.boolean(),
  })
  .openapi("CategoryBreakdownItem");

export const planSummarySchema = z
  .object({
    totalIncome: z.number().openapi({ example: 4500 }),
    totalFixedExpenses: z.number().openapi({ example: 1450 }),
    savingsGoal: z.number().openapi({ example: 800 }),
    availableForVariables: z.number().openapi({ example: 2250 }),
    totalAllocatedBudget: z.number().openapi({ example: 2050 }),
    totalVariableExpenses: z.number().openapi({ example: 1850 }),
    totalExpenses: z.number().openapi({ example: 3300 }),
    actualSavings: z.number().openapi({ example: 1200 }),
    savingsProgressPercent: z.number().openapi({ example: 150 }),
    remainingBudget: z.number().openapi({ example: 200 }),
    allocationDifference: z.number().openapi({ example: -200 }),
    allocationExceedsAvailable: z.boolean().openapi({ example: false }),
    overallUtilizationPercent: z.number().openapi({ example: 90.2 }),
    categoryBreakdown: z.array(categoryBreakdownItemSchema),
  })
  .openapi("PlanSummary");

export const paginationMetaSchema = z
  .object({
    page: z.number().int().openapi({ example: 1 }),
    limit: z.number().int().openapi({ example: 25 }),
    total: z.number().int().openapi({ example: 42 }),
    totalPages: z.number().int().openapi({ example: 2 }),
  })
  .openapi("PaginationMeta");

export function successEnvelope<T extends z.ZodTypeAny>(dataSchema: T) {
  return z.object({
    success: z.boolean().openapi({ example: true }),
    data: dataSchema,
  });
}

export function jsonResponse<T extends z.ZodTypeAny>(
  dataSchema: T,
  description: string
): ResponseConfig {
  return {
    description,
    content: {
      "application/json": {
        schema: successEnvelope(dataSchema),
      },
    },
  };
}

export const validationErrorRef = { $ref: "#/components/responses/ValidationError" };
export const unauthorizedErrorRef = { $ref: "#/components/responses/UnauthorizedError" };
export const notFoundErrorRef = { $ref: "#/components/responses/NotFoundError" };
export const conflictErrorRef = { $ref: "#/components/responses/ConflictError" };

export function registerCommonResponses(registry: OpenAPIRegistry): void {
  registry.register("ApiError", apiErrorSchema);
  registry.register("MessageData", messageDataSchema);
  registry.register("HealthData", healthDataSchema);
  registry.register("CategoryBreakdownItem", categoryBreakdownItemSchema);
  registry.register("PlanSummary", planSummarySchema);
  registry.register("PaginationMeta", paginationMetaSchema);

  registry.registerComponent("responses", "ValidationError", {
    description: "Validation failed or malformed request input",
    content: {
      "application/json": {
        schema: { $ref: "#/components/schemas/ApiError" },
      },
    },
  });

  registry.registerComponent("responses", "UnauthorizedError", {
    description: "Authentication required or invalid credentials",
    content: {
      "application/json": {
        schema: { $ref: "#/components/schemas/ApiError" },
      },
    },
  });

  registry.registerComponent("responses", "NotFoundError", {
    description: "Requested resource was not found",
    content: {
      "application/json": {
        schema: { $ref: "#/components/schemas/ApiError" },
      },
    },
  });

  registry.registerComponent("responses", "ConflictError", {
    description: "Resource conflict (e.g., duplicate record)",
    content: {
      "application/json": {
        schema: { $ref: "#/components/schemas/ApiError" },
      },
    },
  });
}
