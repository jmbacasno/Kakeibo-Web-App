import { NextFunction, Request, Response } from "express";
import { ApplicationError } from "../../../application/errors.js";
import { LoggerInterface } from "../../../application/ports/logging/loggerInterface.js";
import { DomainError } from "../../../domain/errors.js";

export const ErrorCodeToStatus: Record<string, number> = {
  APPLICATION_ERROR: 400,
  VALIDATION_FAILED: 400,
  AUTHENTICATION_FAILED: 401,
  UNAUTHORIZED_ACCESS: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  DOMAIN_ERROR: 400,
  ENTITY_NOT_FOUND: 404,
  INFRASTRUCTURE_ERROR: 500,
  DATABASE_ERROR: 500,
  CONFIGURATION_ERROR: 500,
  SECURITY_ERROR: 500,
};

export interface ExtractedErrorResponse {
  statusCode: number;
  code: string;
  message: string;
  details: unknown;
}

export interface ErrorHandlerStrategy {
  canHandle(err: unknown): boolean;
  handle(err: unknown): ExtractedErrorResponse;
}

function resolveErrorResponse(
  err: unknown,
  customStrategies: ErrorHandlerStrategy[]
): ExtractedErrorResponse {
  const custom = customStrategies.find((s) => s.canHandle(err));
  if (custom) {
    return custom.handle(err);
  }

  if (err instanceof ApplicationError) {
    const code = err.code || "APPLICATION_ERROR";
    return {
      statusCode: ErrorCodeToStatus[code] || 400,
      code,
      message: err.message,
      details: err.details || null,
    };
  }

  if (err instanceof DomainError) {
    const code = err.code || "DOMAIN_ERROR";
    return {
      statusCode: ErrorCodeToStatus[code] || 400,
      code,
      message: err.message,
      details: err.details || null,
    };
  }

  return {
    statusCode: 500,
    code: "INTERNAL_SERVER_ERROR",
    message: "An unexpected error occurred.",
    details: null,
  };
}

export function createGlobalErrorHandler(
  logger: LoggerInterface,
  customStrategies: ErrorHandlerStrategy[] = []
) {
  return function globalErrorHandler(
    err: unknown,
    _req: Request,
    res: Response,
    _next: NextFunction
  ): void {
    const { statusCode, code, message, details } = resolveErrorResponse(
      err,
      customStrategies
    );

    if (statusCode >= 500) {
      logger.error("Unhandled server error:", err);
    } else {
      logger.warn(`Request error [${code}]: ${message}`);
    }

    res.status(statusCode).json({
      success: false,
      code,
      message,
      error: message,
      details,
    });
  };
}
