import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { authSecurity } from "../registry.js";
import { updateUserSettingsSchema } from "../../schemas/userSettingsSchemas.js";
import {
  jsonResponse,
  unauthorizedErrorRef,
  validationErrorRef,
} from "../../../../docs/commonResponses.js";
import { userSettingsItemDataSchema } from "../responses/userSettingsResponses.js";

export function registerUserSettingsDocs(registry: OpenAPIRegistry): void {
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
