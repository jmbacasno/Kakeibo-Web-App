import { Request, Response } from "express";
import rateLimit from "express-rate-limit";

export interface RateLimitOptions {
  windowMs: number;
  maxRequests: number;
  message?: string;
}

export function createRateLimitMiddleware({
  windowMs,
  maxRequests,
  message = "Too many requests. Please try again later.",
}: RateLimitOptions) {
  return rateLimit({
    windowMs,
    limit: maxRequests,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    handler: (req: Request, res: Response) => {
      const resetTime = (req as Request & { rateLimit?: { resetTime?: Date } }).rateLimit?.resetTime;
      const retryAfterSeconds = resetTime
        ? Math.max(1, Math.ceil((resetTime.getTime() - Date.now()) / 1000))
        : Math.ceil(windowMs / 1000);

      res.status(429).json({
        success: false,
        code: "TOO_MANY_REQUESTS",
        message,
        error: message,
        details: { retryAfterSeconds },
      });
    },
  });
}
