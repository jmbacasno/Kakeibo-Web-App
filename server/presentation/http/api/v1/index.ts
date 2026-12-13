import { Router } from "express";
import { ExpressAppDependencies } from "../../app.js";
import { mountDocs } from "../../docs/mountDocs.js";
import { AuthController } from "./auth/auth.controller.js";
import { createAuthRoutes } from "./auth/auth.routes.js";
import { DashboardController } from "./dashboard/dashboard.controller.js";
import { createDashboardRoutes } from "./dashboard/dashboard.routes.js";
import { FixedExpenseController } from "./fixedExpenses/fixedExpense.controller.js";
import { createFixedExpenseRoutes } from "./fixedExpenses/fixedExpense.routes.js";
import { IncomeController } from "./incomes/income.controller.js";
import { createIncomeRoutes } from "./incomes/income.routes.js";
import { MonthlyPlanController } from "./monthlyPlans/monthlyPlan.controller.js";
import { createMonthlyPlanRoutes } from "./monthlyPlans/monthlyPlan.routes.js";
import { MonthlyReflectionController } from "./monthlyReflections/monthlyReflection.controller.js";
import { createMonthlyReflectionRoutes } from "./monthlyReflections/monthlyReflection.routes.js";
import { buildV1Spec } from "./openapi.js";
import { createSystemRoutes } from "./system/system.routes.js";
import { UserSettingsController } from "./userSettings/userSettings.controller.js";
import { createUserSettingsRoutes } from "./userSettings/userSettings.routes.js";
import { VariableExpenseController } from "./variableExpenses/variableExpense.controller.js";
import { createVariableExpenseRoutes } from "./variableExpenses/variableExpense.routes.js";

export function createV1Routes(dependencies: ExpressAppDependencies): Router {
  const v1Router = Router();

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

  v1Router.use(createSystemRoutes());
  v1Router.use("/auth", createAuthRoutes(authController));
  v1Router.use("/monthly-plans", createMonthlyPlanRoutes(monthlyPlanController));
  v1Router.use("/incomes", createIncomeRoutes(incomeController));
  v1Router.use("/fixed-expenses", createFixedExpenseRoutes(fixedExpenseController));
  v1Router.use("/variable-expenses", createVariableExpenseRoutes(variableExpenseController));
  v1Router.use("/monthly-reflections", createMonthlyReflectionRoutes(monthlyReflectionController));
  v1Router.use("/dashboard", createDashboardRoutes(dashboardController));
  v1Router.use("/user-settings", createUserSettingsRoutes(userSettingsController));

  if (dependencies.httpConfig.nodeEnv !== "production") {
    v1Router.use("/docs", mountDocs(buildV1Spec()));
  }

  return v1Router;
}
