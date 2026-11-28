import { Router } from "express";
import { requireAuth } from "../../../middlewares/auth.js";
import { validateIdParam } from "../../../middlewares/validation.js";
import { ReflectionController } from "../controllers/reflectionController.js";

export function createReflectionRoutes(controller: ReflectionController): Router {
  const router = Router();
  router.use(requireAuth);

  router.get("/", controller.listReflections);
  router.get("/:id", validateIdParam, controller.getReflectionById);
  router.post("/", controller.createReflection);
  router.put("/:id", validateIdParam, controller.updateReflection);
  router.delete("/:id", validateIdParam, controller.deleteReflection);

  return router;
}
