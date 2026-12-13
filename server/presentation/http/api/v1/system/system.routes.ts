import { Router } from "express";

export function createSystemRoutes(): Router {
  const router = Router();

  router.get("/health", (_req, res) => {
    res.json({
      success: true,
      data: {
        status: "ok",
        service: "kakeibo-api",
        timestamp: new Date().toISOString(),
      },
    });
  });

  return router;
}
