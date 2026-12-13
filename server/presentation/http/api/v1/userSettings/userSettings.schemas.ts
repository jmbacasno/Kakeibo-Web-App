import { z } from "zod";
import {
  SUPPORTED_CURRENCIES,
  SUPPORTED_DATE_FORMATS,
  SUPPORTED_LANGUAGES,
  SUPPORTED_THEMES,
} from "../../../../../domain/entities/userSettings/validators.js";

export const updateUserSettingsSchema = z
  .object({
    currency: z
      .string()
      .trim()
      .toUpperCase()
      .refine((val) => (SUPPORTED_CURRENCIES as readonly string[]).includes(val), {
        message: "Unsupported currency code",
      })
      .optional(),
    language: z
      .string()
      .trim()
      .toLowerCase()
      .refine((val) => (SUPPORTED_LANGUAGES as readonly string[]).includes(val), {
        message: "Unsupported language code",
      })
      .optional(),
    theme: z
      .string()
      .trim()
      .toLowerCase()
      .refine((val) => (SUPPORTED_THEMES as readonly string[]).includes(val), {
        message: "Theme must be system, light, or dark",
      })
      .optional(),
    dateFormat: z
      .string()
      .trim()
      .refine((val) => (SUPPORTED_DATE_FORMATS as readonly string[]).includes(val), {
        message: "Unsupported date format",
      })
      .optional(),
    firstDayOfWeek: z
      .number()
      .int("First day of week must be 0 (Sunday), 1 (Monday), or 6 (Saturday)")
      .refine((val) => val === 0 || val === 1 || val === 6, {
        message: "First day of week must be 0 (Sunday), 1 (Monday), or 6 (Saturday)",
      })
      .optional(),
  })
  .strict();
