import { Router } from "express";
import { requireAuth } from "../../../middlewares/auth.js";
import { validateIdParam } from "../../../middlewares/validation.js";
import { FixedExpenseController } from "../controllers/fixedExpenseController.js";

export function createFixedExpenseRoutes(controller: FixedExpenseController): Router {
  const router = Router();
  router.use(requireAuth);

  router.get("/", controller.listFixedExpenses);
  router.get("/:id", validateIdParam, controller.getFixedExpenseById);
  router.post("/", controller.createFixedExpense);
  router.put("/:id", validateIdParam, controller.updateFixedExpense);
  router.delete("/:id", validateIdParam, controller.deleteFixedExpense);

  return router;
}
