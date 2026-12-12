import { z } from "zod";
import {
  SUPPORTED_CURRENCIES,
  SUPPORTED_DATE_FORMATS,
  SUPPORTED_LANGUAGES,
  SUPPORTED_THEMES,
} from "../../../../../../domain/entities/userSettings/validators.js";
import { registry } from "../registry.js";

export const userSettingsSchema = registry.register(
  "UserSettings",
  z.object({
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
);

export const userSettingsItemDataSchema = z.object({
  settings: userSettingsSchema,
});
