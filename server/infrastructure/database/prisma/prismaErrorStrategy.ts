import { Prisma } from "@prisma/client";

export interface PrismaErrorResponse {
  statusCode: number;
  code: string;
  message: string;
  details: unknown;
}

export const prismaErrorStrategy = {
  canHandle: (err: unknown): boolean => {
    if (!err || typeof err !== "object") return false;
    const e = err as { name?: string; constructor?: { name?: string } };
    return (
      err instanceof Prisma.PrismaClientKnownRequestError ||
      err instanceof Prisma.PrismaClientUnknownRequestError ||
      err instanceof Prisma.PrismaClientRustPanicError ||
      err instanceof Prisma.PrismaClientInitializationError ||
      err instanceof Prisma.PrismaClientValidationError ||
      Boolean(e.constructor?.name?.startsWith("PrismaClient")) ||
      Boolean(e.name?.startsWith("PrismaClient"))
    );
  },
  handle: (err: unknown): PrismaErrorResponse => {
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      if (err.code === "P2002") {
        return {
          statusCode: 409,
          code: "CONFLICT",
          message: "A record with this value already exists.",
          details: null,
        };
      }
      if (err.code === "P2003") {
        return {
          statusCode: 400,
          code: "VALIDATION_FAILED",
          message: "Invalid reference to a related record.",
          details: null,
        };
      }
      if (err.code === "P2025") {
        return {
          statusCode: 404,
          code: "NOT_FOUND",
          message: "Requested record was not found.",
          details: null,
        };
      }
    }
    return {
      statusCode: 500,
      code: "DATABASE_ERROR",
      message: "A database error occurred.",
      details: null,
    };
  },
};
