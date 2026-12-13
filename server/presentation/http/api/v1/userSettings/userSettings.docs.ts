import { z } from "zod";
import {
  SUPPORTED_CURRENCIES,
  SUPPORTED_DATE_FORMATS,
  SUPPORTED_LANGUAGES,
  SUPPORTED_THEMES,
} from "../../../../../domain/entities/userSettings/validators.js";
import {
  jsonResponse,
  unauthorizedErrorRef,
  validationErrorRef,
} from "../../../docs/commonResponses.js";
import type { V1DocsContext } from "../openapi.js";
import { updateUserSettingsSchema } from "./userSettings.schemas.js";

export const userSettingsSchema = z
  .object({
    id: z.string().uuid().openapi({ example: "00000000-0000-4000-8000-000000000001" }),
    userId: z.string().uuid().openapi({ example: "00000000-0000-4000-8000-000000000001" }),
    currency: z.enum(SUPPORTED_CURRENCIES).openapi({ example: "USD" }),
    language: z.enum(SUPPORTED_LANGUAGES).openapi({ example: "en" }),
    theme: z.enum(SUPPORTED_THEMES).openapi({ example: "system" }),
    dateFormat: z.enum(SUPPORTED_DATE_FORMATS).openapi({ example: "MMM D, YYYY" }),
    firstDayOfWeek: z.number().int().openapi({ enum: [0, 1], example: 1 }),
    createdAt: z.string().datetime().nullable(),
    updatedAt: z.string().datetime().nullable(),
  })
  .openapi("UserSettings");

export const userSettingsItemDataSchema = z.object({
  settings: userSettingsSchema,
});

export function registerUserSettingsDocs({ registry, authSecurity }: V1DocsContext): void {
  registry.register("UserSettings", userSettingsSchema);

  const updateUserSettingsInput = registry.register(
    "UpdateUserSettingsInput",
    updateUserSettingsSchema.openapi({
      example: {
        currency: "USD",
        language: "en",
        theme: "system",
        dateFormat: "YYYY-MM-DD",
        firstDayOfWeek: 1,
      },
    })
  );

  registry.registerPath({
    method: "get",
    path: "/user-settings",
    summary: "Get personal application preferences for the authenticated user",
    tags: ["UserSettings"],
    security: authSecurity,
    responses: {
      200: jsonResponse(userSettingsItemDataSchema, "UserSettings object"),
      401: unauthorizedErrorRef,
    },
  });

  registry.registerPath({
    method: "put",
    path: "/user-settings",
    summary: "Update personal application preferences for the authenticated user",
    tags: ["UserSettings"],
    security: authSecurity,
    request: {
      body: {
        required: true,
        content: { "application/json": { schema: updateUserSettingsInput } },
      },
    },
    responses: {
      200: jsonResponse(userSettingsItemDataSchema, "Updated UserSettings object"),
      400: validationErrorRef,
      401: unauthorizedErrorRef,
    },
  });

  registry.registerPath({
    method: "patch",
    path: "/user-settings",
    summary: "Partially update personal application preferences",
    tags: ["UserSettings"],
    security: authSecurity,
    request: {
      body: {
        required: true,
        content: { "application/json": { schema: updateUserSettingsInput } },
      },
    },
    responses: {
      200: jsonResponse(userSettingsItemDataSchema, "Updated UserSettings object"),
      400: validationErrorRef,
      401: unauthorizedErrorRef,
    },
  });
}
