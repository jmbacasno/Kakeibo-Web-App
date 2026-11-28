import { Router } from "express";
import { requireAuth } from "../../../middlewares/auth.js";
import { validateIdParam } from "../../../middlewares/validation.js";
import { VariableExpenseController } from "../controllers/variableExpenseController.js";

export function createVariableExpenseRoutes(controller: VariableExpenseController): Router {
  const router = Router();
  router.use(requireAuth);

  router.get("/", controller.listVariableExpenses);
  router.get("/:id", validateIdParam, controller.getVariableExpenseById);
  router.post("/", controller.createVariableExpense);
  router.put("/:id", validateIdParam, controller.updateVariableExpense);
  router.delete("/:id", validateIdParam, controller.deleteVariableExpense);

  return router;
}
