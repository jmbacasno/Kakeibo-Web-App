import { Router } from "express";
import { requireAuth } from "../../../middlewares/auth.js";
import { UserSettingsController } from "../controllers/userSettingsController.js";

export function createUserSettingsRoutes(controller: UserSettingsController): Router {
  const router = Router();
  router.use(requireAuth);

  router.get("/", controller.getUserSettings);
  router.put("/", controller.updateUserSettings);
  router.patch("/", controller.updateUserSettings);

  return router;
}
