import { Router } from "express";
import { requireAuth } from "../../../middlewares/auth.js";
import { validateIdParam } from "../../../middlewares/validation.js";
import { MonthlyReflectionController } from "../controllers/monthlyReflectionController.js";

export function createMonthlyReflectionRoutes(controller: MonthlyReflectionController): Router {
  const router = Router();
  router.use(requireAuth);

  router.get("/", controller.listMonthlyReflections);
  router.get("/:id", validateIdParam, controller.getMonthlyReflectionById);
  router.post("/", controller.createMonthlyReflection);
  router.put("/:id", validateIdParam, controller.updateMonthlyReflection);
  router.delete("/:id", validateIdParam, controller.deleteMonthlyReflection);

  return router;
}
