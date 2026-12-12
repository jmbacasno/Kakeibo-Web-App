import { NextFunction, Request, Response } from "express";
import { UnauthorizedError } from "../../../application/errors.js";
import { TokenServiceInterface } from "../../../application/ports/security/tokenServiceInterface.js";
import { UnitOfWorkInterface } from "../../../application/ports/repositories/unitOfWorkInterface.js";

export const AUTH_COOKIE_NAME = "kakeibo_token";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface AuthenticatedUserContext {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  persist: boolean;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUserContext;
}

function extractToken(req: Request): string | undefined {
  if (req.cookies) {
    const cookieToken = req.cookies[AUTH_COOKIE_NAME];
    if (typeof cookieToken === "string" && cookieToken.length > 0) {
      return cookieToken;
    }
  }

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const bearer = authHeader.slice(7).trim();
    if (bearer.length > 0) {
      return bearer;
    }
  }

  return undefined;
}

export function createParseUserSessionMiddleware(
  tokenService: TokenServiceInterface,
  unitOfWork: UnitOfWorkInterface
) {
  return async function parseUserSession(
    req: Request,
    _res: Response,
    next: NextFunction
  ): Promise<void> {
    const token = extractToken(req);

    if (token) {
      const decoded = tokenService.verifyToken(token);
      if (decoded) {
        const rawId = decoded.sub ?? decoded.id;
        const userId = typeof rawId === "string" ? rawId.trim() : "";

        if (UUID_REGEX.test(userId)) {
          const user = await unitOfWork.users.findById(userId);
          if (user && user.id) {
            (req as AuthenticatedRequest).user = {
              id: user.id,
              email: user.email.value,
              firstName: user.firstName,
              lastName: user.lastName,
              persist: decoded.persist !== false,
            };
          }
        }
      }
    }

    next();
  };
}

export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  const authReq = req as AuthenticatedRequest;
  if (!authReq.user) {
    throw new UnauthorizedError("Authentication required. Please sign in.");
  }
  next();
}
