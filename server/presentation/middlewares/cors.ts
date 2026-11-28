import { NextFunction, Request, Response } from "express";

export function createCorsMiddleware(corsOrigin: string, nodeEnv: string = "development") {
  const allowedOrigins = corsOrigin
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
  const isWildcard = allowedOrigins.length === 0 || allowedOrigins.includes("*");

  return function corsMiddleware(req: Request, res: Response, next: NextFunction): void {
    const requestOrigin = req.headers.origin;

    if (isWildcard) {
      if (nodeEnv !== "production") {
        // In dev/preview environments, allow credentials from the active origin
        res.setHeader("Access-Control-Allow-Origin", requestOrigin || "*");
        res.setHeader("Access-Control-Allow-Credentials", "true");
        if (requestOrigin) {
          res.setHeader("Vary", "Origin");
        }
      } else {
        // In production with wildcard CORS, never reflect arbitrary origins with credentials
        res.setHeader("Access-Control-Allow-Origin", "*");
      }
    } else if (requestOrigin && allowedOrigins.includes(requestOrigin)) {
      res.setHeader("Access-Control-Allow-Origin", requestOrigin);
      res.setHeader("Access-Control-Allow-Credentials", "true");
      res.setHeader("Vary", "Origin");
    }

    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, PATCH, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With");

    if (req.method === "OPTIONS") {
      res.sendStatus(204);
      return;
    }

    next();
  };
}
