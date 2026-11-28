import { Router } from "express";
import { ExpressAppDependencies } from "../../../expressApp.js";
import { mountDocs } from "../../../docs/mountDocs.js";
import { buildV1Spec } from "../docs/index.js";
import { AuthController } from "../controllers/authController.js";
import { DashboardController } from "../controllers/dashboardController.js";
import { FixedExpenseController } from "../controllers/fixedExpenseController.js";
import { IncomeController } from "../controllers/incomeController.js";
import { PlanController } from "../controllers/planController.js";
import { ReflectionController } from "../controllers/reflectionController.js";
import { SettingsController } from "../controllers/settingsController.js";
import { VariableExpenseController } from "../controllers/variableExpenseController.js";
import { createAuthRoutes } from "./authRoutes.js";
import { createDashboardRoutes } from "./dashboardRoutes.js";
import { createFixedExpenseRoutes } from "./fixedExpenseRoutes.js";
import { createIncomeRoutes } from "./incomeRoutes.js";
import { createPlanRoutes } from "./planRoutes.js";
import { createReflectionRoutes } from "./reflectionRoutes.js";
import { createSettingsRoutes } from "./settingsRoutes.js";
import { createVariableExpenseRoutes } from "./variableExpenseRoutes.js";

export function createV1Routes(dependencies: ExpressAppDependencies): Router {
  const v1Router = Router();

  v1Router.get("/health", (_req, res) => {
    res.json({
      success: true,
      data: {
        status: "ok",
        service: "kakeibo-api",
        timestamp: new Date().toISOString(),
      },
    });
  });

  const authController = new AuthController(
    dependencies.authApplicationService,
    dependencies.httpConfig.authCookieMaxAgeMs
  );
  const planController = new PlanController(dependencies.monthlyPlanApplicationService);
  const incomeController = new IncomeController(dependencies.incomeApplicationService);
  const fixedExpenseController = new FixedExpenseController(
    dependencies.fixedExpenseApplicationService
  );
  const variableExpenseController = new VariableExpenseController(
    dependencies.variableExpenseApplicationService
  );
  const reflectionController = new ReflectionController(
    dependencies.monthlyReflectionApplicationService
  );
  const dashboardController = new DashboardController(dependencies.dashboardApplicationService);
  const settingsController = new SettingsController(dependencies.userSettingsApplicationService);

  v1Router.use("/auth", createAuthRoutes(authController));
  v1Router.use("/plans", createPlanRoutes(planController));
  v1Router.use("/incomes", createIncomeRoutes(incomeController));
  v1Router.use("/fixed-expenses", createFixedExpenseRoutes(fixedExpenseController));
  v1Router.use("/variable-expenses", createVariableExpenseRoutes(variableExpenseController));
  v1Router.use("/monthly-reflections", createReflectionRoutes(reflectionController));
  v1Router.use("/dashboard", createDashboardRoutes(dashboardController));
  v1Router.use("/settings", createSettingsRoutes(settingsController));
  v1Router.use("/docs", mountDocs(buildV1Spec()));

  return v1Router;
}
