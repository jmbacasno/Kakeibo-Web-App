import { Router } from "express";
import { requireAuth } from "../../../middlewares/auth.js";
import { DashboardController } from "../controllers/dashboardController.js";

export function createDashboardRoutes(controller: DashboardController): Router {
  const router = Router();
  router.use(requireAuth);

  router.get("/", controller.getDashboard);

  return router;
}
