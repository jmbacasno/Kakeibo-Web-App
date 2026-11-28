import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { authSecurity } from "../registry.js";
import { dashboardQuerySchema } from "../../schemas/dashboardSchemas.js";
import {
  jsonResponse,
  unauthorizedErrorRef,
  validationErrorRef,
} from "../../../../docs/commonResponses.js";
import { dashboardDataSchema } from "../responses/dashboardResponses.js";

export function registerDashboardDocs(registry: OpenAPIRegistry): void {
  registry.registerPath({
    method: "get",
    path: "/dashboard",
    summary: "Fetch selective monthly dashboard metrics and Kakeibo analytics",
    description:
      "Returns base period context (`month`, `year`, `hasPlan`) plus only the sections specified in the comma-separated `include` query parameter (or all sections when `include` is omitted).",
    tags: ["Dashboard"],
    security: authSecurity,
    request: {
      query: dashboardQuerySchema,
    },
    responses: {
      200: jsonResponse(dashboardDataSchema, "Dashboard summary payload"),
      400: validationErrorRef,
      401: unauthorizedErrorRef,
    },
  });
}
