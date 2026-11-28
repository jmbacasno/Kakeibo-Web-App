import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { authSecurity } from "../registry.js";
import { updateUserSettingsSchema } from "../../schemas/userSettingsSchemas.js";
import {
  jsonResponse,
  unauthorizedErrorRef,
  validationErrorRef,
} from "../../../../docs/commonResponses.js";
import { settingsItemDataSchema } from "../responses/settingsResponses.js";

export function registerSettingsDocs(registry: OpenAPIRegistry): void {
  const updateUserSettingsInput = registry.register(
    "UpdateUserSettingsInput",
    updateUserSettingsSchema.openapi({
      example: {
        currency: "USD",
        language: "en",
        theme: "system",
        dateFormat: "MMM D, YYYY",
        firstDayOfWeek: 1,
      },
    })
  );

  registry.registerPath({
    method: "get",
    path: "/settings",
    summary: "Get personal application preferences for the authenticated user",
    tags: ["Settings"],
    security: authSecurity,
    responses: {
      200: jsonResponse(settingsItemDataSchema, "UserSettings object"),
      401: unauthorizedErrorRef,
    },
  });

  registry.registerPath({
    method: "put",
    path: "/settings",
    summary: "Update personal application preferences for the authenticated user",
    tags: ["Settings"],
    security: authSecurity,
    request: {
      body: {
        required: true,
        content: { "application/json": { schema: updateUserSettingsInput } },
      },
    },
    responses: {
      200: jsonResponse(settingsItemDataSchema, "Updated UserSettings object"),
      400: validationErrorRef,
      401: unauthorizedErrorRef,
    },
  });

  registry.registerPath({
    method: "patch",
    path: "/settings",
    summary: "Partially update personal application preferences",
    tags: ["Settings"],
    security: authSecurity,
    request: {
      body: {
        required: true,
        content: { "application/json": { schema: updateUserSettingsInput } },
      },
    },
    responses: {
      200: jsonResponse(settingsItemDataSchema, "Updated UserSettings object"),
      400: validationErrorRef,
      401: unauthorizedErrorRef,
    },
  });
}
