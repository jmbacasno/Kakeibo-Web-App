import { NextFunction, Request, Response } from "express";
import { z, ZodError } from "zod";
import { ValidationError } from "../../../application/errors.js";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function validateIdParam(req: Request, _res: Response, next: NextFunction): void {
  const idParam = req.params.id;
  if (idParam !== undefined && !UUID_REGEX.test(idParam)) {
    throw new ValidationError("Resource ID must be a valid UUID.");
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
