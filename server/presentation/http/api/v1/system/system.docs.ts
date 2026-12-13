import { z } from "zod";
import { jsonResponse } from "../../../docs/commonResponses.js";
import type { V1DocsContext } from "../openapi.js";

export const healthDataSchema = z
  .object({
    status: z.string().openapi({ example: "ok" }),
    service: z.string().openapi({ example: "kakeibo-api" }),
    timestamp: z.string().datetime(),
  })
  .openapi("HealthData");

export function registerSystemDocs({ registry }: V1DocsContext): void {
  registry.register("HealthData", healthDataSchema);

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
