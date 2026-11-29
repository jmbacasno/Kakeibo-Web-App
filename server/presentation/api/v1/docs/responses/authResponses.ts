import { z } from "zod";
import { registry } from "../registry.js";

export const userSchema = registry.register(
  "User",
  z.object({
    id: z.string().uuid().openapi({ example: "00000000-0000-4000-8000-000000000001" }),
    firstName: z.string().openapi({ example: "John" }),
    lastName: z.string().openapi({ example: "Doe" }),
    email: z.string().email().openapi({ example: "john.doe@gmail.com" }),
    lastLoginAt: z.string().datetime().nullable(),
    loginCount: z.number().int().openapi({ example: 3 }),
    failLoginCount: z.number().int().openapi({ example: 0 }),
    createdAt: z.string().datetime().nullable(),
    updatedAt: z.string().datetime().nullable(),
  })
);

export const authSessionSchema = registry.register(
  "AuthSession",
  z.object({
    user: userSchema,
    token: z.string().openapi({ description: "Signed JWT access token" }),
  })
);

export const meDataSchema = z.object({
  user: userSchema,
});
