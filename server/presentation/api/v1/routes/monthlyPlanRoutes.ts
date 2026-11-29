import { Router } from "express";
import { requireAuth } from "../../../middlewares/auth.js";
import { validateIdParam } from "../../../middlewares/validation.js";
import { MonthlyPlanController } from "../controllers/monthlyPlanController.js";

export function createMonthlyPlanRoutes(controller: MonthlyPlanController): Router {
  const router = Router();
  router.use(requireAuth);

  router.get("/", controller.listMonthlyPlans);
  router.get("/current", controller.getCurrentMonthlyPlan);
  router.get("/:id", validateIdParam, controller.getMonthlyPlanById);
  router.get("/:id/summary", validateIdParam, controller.getMonthlyPlanSummary);
  router.post("/", controller.createMonthlyPlan);
  router.put("/:id", validateIdParam, controller.updateMonthlyPlan);

  return router;
}
