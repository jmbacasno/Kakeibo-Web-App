import crypto from "crypto";
import { NextFunction, Request, Response } from "express";
import { LoggerInterface } from "../../../application/ports/logging/loggerInterface.js";

export function createRequestLoggerMiddleware(logger: LoggerInterface) {
  return function requestLoggerMiddleware(req: Request, res: Response, next: NextFunction): void {
    const incoming = req.headers["x-correlation-id"] || req.headers["x-trace-id"];
    const traceId = typeof incoming === "string" && incoming.trim() ? incoming : crypto.randomUUID();
    res.setHeader("X-Trace-ID", traceId);

    if (!req.originalUrl.startsWith("/api")) {
      next();
      return;
    }

    const start = performance.now();
    res.on("finish", () => {
      const durationMs = (performance.now() - start).toFixed(1);
      logger.info(`${req.method} ${req.originalUrl} ${res.statusCode} (${durationMs}ms)`, { traceId });
    });

    next();
  };
}
