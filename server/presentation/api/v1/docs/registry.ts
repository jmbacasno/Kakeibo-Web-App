import { extendZodWithOpenApi, OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";

extendZodWithOpenApi(z);

export const registry = new OpenAPIRegistry();

registry.registerComponent("securitySchemes", "BearerAuth", {
  type: "http",
  scheme: "bearer",
  bearerFormat: "JWT",
  description: "JWT Bearer token passed in Authorization header.",
});

registry.registerComponent("securitySchemes", "CookieAuth", {
  type: "apiKey",
  in: "cookie",
  name: "kakeibo_token",
  description: "HTTP-only cookie containing JWT session token.",
});

export const authSecurity: Array<Record<string, string[]>> = [
  { BearerAuth: [] },
  { CookieAuth: [] },
];

export const idParamsSchema = z.object({
  id: z
    .string()
    .uuid()
    .openapi({
      param: {
        name: "id",
        in: "path",
        description: "UUID resource identifier",
      },
      example: "00000000-0000-4000-8000-000000000001",
    }),
});
