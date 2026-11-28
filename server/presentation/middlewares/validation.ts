import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";
import { NextFunction, Request, Response } from "express";
import { z, ZodError } from "zod";
import { ValidationError } from "../../application/errors.js";
import { CalendarDate } from "../../domain/valueObjects/calendarDate.js";

extendZodWithOpenApi(z);

function parsePositiveInt(raw: string, label: string): number {
  const parsed = parseInt(raw, 10);
  if (Number.isNaN(parsed) || parsed <= 0 || parsed.toString() !== raw) {
    throw new ValidationError(`${label} must be a valid positive integer.`);
  }
  return parsed;
}

export function validateIdParam(req: Request, _res: Response, next: NextFunction): void {
  const idParam = req.params.id;
  if (idParam !== undefined) {
    parsePositiveInt(idParam, "Resource ID");
  }
  const categoryIdParam = req.params.categoryId;
  if (categoryIdParam !== undefined) {
    parsePositiveInt(categoryIdParam, "Category ID");
  }
  next();
}

export function parseSchema<T extends z.ZodTypeAny>(schema: T, data: unknown): z.infer<T> {
  try {
    return schema.parse(data);
  } catch (err) {
    if (err instanceof ZodError) {
      const formatted = err.issues.map((i) => ({
        field: i.path.join("."),
        message: i.message,
      }));
      throw new ValidationError(formatted[0]?.message || "Input validation failed", formatted);
    }
    throw err;
  }
}

export function normalizeCalendarDateInput(value: unknown): string {
  if (value instanceof Date) {
    return CalendarDate.fromDate(value).toISODate();
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      return CalendarDate.fromString(trimmed).toISODate();
    }
    const parsed = new Date(trimmed);
    if (!Number.isNaN(parsed.getTime())) {
      return CalendarDate.fromDate(parsed).toISODate();
    }
  }
  throw new Error("Invalid date");
}

const isoDateStringSchema = z
  .string({ error: "Date must be a valid YYYY-MM-DD date" })
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be a valid YYYY-MM-DD date")
  .refine((val) => {
    try {
      CalendarDate.fromString(val);
      return true;
    } catch {
      return false;
    }
  }, "Date must be a valid calendar date");

export const dateInputSchema = z
  .preprocess((val) => {
    if (typeof val === "string" || val instanceof Date) {
      try {
        return normalizeCalendarDateInput(val);
      } catch {
        return val;
      }
    }
    return val;
  }, isoDateStringSchema)
  .openapi({ type: "string", format: "date", example: "2026-11-15" });
