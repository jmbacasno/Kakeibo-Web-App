import { Router } from "express";
import { requireAuth } from "../../../middlewares/auth.js";
import { SettingsController } from "../controllers/settingsController.js";

export function createSettingsRoutes(controller: SettingsController): Router {
  const router = Router();
  router.use(requireAuth);

  router.get("/", controller.getSettings);
  router.put("/", controller.updateSettings);
  router.patch("/", controller.updateSettings);

  return router;
}
