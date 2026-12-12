import { Router } from "express";
import { requireAuth } from "../../../middlewares/auth.js";
import { validateIdParam } from "../../../middlewares/validation.js";
import { IncomeController } from "../controllers/incomeController.js";

export function createIncomeRoutes(controller: IncomeController): Router {
  const router = Router();
  router.use(requireAuth);

  router.get("/", controller.listIncomes);
  router.get("/:id", validateIdParam, controller.getIncomeById);
  router.post("/", controller.createIncome);
  router.put("/:id", validateIdParam, controller.updateIncome);
  router.delete("/:id", validateIdParam, controller.deleteIncome);

  return router;
}
