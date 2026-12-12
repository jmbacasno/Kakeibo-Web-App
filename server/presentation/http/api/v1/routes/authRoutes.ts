import { Router } from "express";
import { requireAuth } from "../../../middlewares/auth.js";
import { createRateLimitMiddleware } from "../../../middlewares/rateLimit.js";
import { AuthController } from "../controllers/authController.js";

export function createAuthRoutes(controller: AuthController): Router {
  const router = Router();

  const loginLimiter = createRateLimitMiddleware({
    windowMs: 15 * 60 * 1000,
    maxRequests: 30,
    message: "Too many login attempts. Please wait a few minutes and try again.",
  });

  const registerLimiter = createRateLimitMiddleware({
    windowMs: 15 * 60 * 1000,
    maxRequests: 20,
    message: "Too many registration attempts. Please wait a few minutes and try again.",
  });

  router.post("/register", registerLimiter, controller.register);
  router.post("/login", loginLimiter, controller.login);
  router.post("/logout", controller.logout);
  router.get("/me", controller.getMe);
  router.put("/account", requireAuth, controller.updateAccount);
  router.put("/password", requireAuth, controller.changePassword);
  router.delete("/account", requireAuth, controller.deleteAccount);

  return router;
}
