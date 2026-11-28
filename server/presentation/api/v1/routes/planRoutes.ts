import { Router } from "express";
import { requireAuth } from "../../../middlewares/auth.js";
import { validateIdParam } from "../../../middlewares/validation.js";
import { PlanController } from "../controllers/planController.js";

export function createPlanRoutes(controller: PlanController): Router {
  const router = Router();
  router.use(requireAuth);

  router.get("/", controller.listPlans);
  router.get("/current", controller.getCurrentPlan);
  router.get("/:id", validateIdParam, controller.getPlanById);
  router.get("/:id/summary", validateIdParam, controller.getPlanSummary);
  router.post("/", controller.createPlan);
  router.put("/:id", validateIdParam, controller.updatePlan);

  return router;
}
