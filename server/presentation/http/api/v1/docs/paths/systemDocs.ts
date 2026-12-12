import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { healthDataSchema, jsonResponse } from "../../../../docs/commonResponses.js";

export function registerSystemDocs(registry: OpenAPIRegistry): void {
  registry.registerPath({
    method: "get",
    path: "/health",
    summary: "Health check",
    tags: ["System"],
    responses: {
      200: jsonResponse(healthDataSchema, "Server is healthy"),
    },
  });
}
