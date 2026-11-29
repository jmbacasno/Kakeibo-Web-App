import { Router } from "express";
import { ExpressAppDependencies } from "../../../expressApp.js";
import { mountDocs } from "../../../docs/mountDocs.js";
import { buildV1Spec } from "../docs/index.js";
import { AuthController } from "../controllers/authController.js";
import { DashboardController } from "../controllers/dashboardController.js";
import { FixedExpenseController } from "../controllers/fixedExpenseController.js";
import { IncomeController } from "../controllers/incomeController.js";
import { MonthlyPlanController } from "../controllers/monthlyPlanController.js";
import { MonthlyReflectionController } from "../controllers/monthlyReflectionController.js";
import { UserSettingsController } from "../controllers/userSettingsController.js";
import { VariableExpenseController } from "../controllers/variableExpenseController.js";
import { createAuthRoutes } from "./authRoutes.js";
import { createDashboardRoutes } from "./dashboardRoutes.js";
import { createFixedExpenseRoutes } from "./fixedExpenseRoutes.js";
import { createIncomeRoutes } from "./incomeRoutes.js";
import { createMonthlyPlanRoutes } from "./monthlyPlanRoutes.js";
import { createMonthlyReflectionRoutes } from "./monthlyReflectionRoutes.js";
import { createUserSettingsRoutes } from "./userSettingsRoutes.js";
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
  const monthlyPlanController = new MonthlyPlanController(
    dependencies.monthlyPlanApplicationService
  );
  const incomeController = new IncomeController(dependencies.incomeApplicationService);
  const fixedExpenseController = new FixedExpenseController(
    dependencies.fixedExpenseApplicationService
  );
  const variableExpenseController = new VariableExpenseController(
    dependencies.variableExpenseApplicationService
  );
  const monthlyReflectionController = new MonthlyReflectionController(
    dependencies.monthlyReflectionApplicationService
  );
  const dashboardController = new DashboardController(dependencies.dashboardApplicationService);
  const userSettingsController = new UserSettingsController(
    dependencies.userSettingsApplicationService
  );

  v1Router.use("/auth", createAuthRoutes(authController));
  v1Router.use("/monthly-plans", createMonthlyPlanRoutes(monthlyPlanController));
  v1Router.use("/incomes", createIncomeRoutes(incomeController));
  v1Router.use("/fixed-expenses", createFixedExpenseRoutes(fixedExpenseController));
  v1Router.use("/variable-expenses", createVariableExpenseRoutes(variableExpenseController));
  v1Router.use("/monthly-reflections", createMonthlyReflectionRoutes(monthlyReflectionController));
  v1Router.use("/dashboard", createDashboardRoutes(dashboardController));
  v1Router.use("/user-settings", createUserSettingsRoutes(userSettingsController));
  v1Router.use("/docs", mountDocs(buildV1Spec()));

  return v1Router;
}
