import cookieParser from "cookie-parser";
import express, { Express } from "express";
import "express-async-errors";
import { LoggerInterface } from "../../application/ports/logging/loggerInterface.js";
import { TokenServiceInterface } from "../../application/ports/security/tokenServiceInterface.js";
import { AuthService } from "../../application/services/authService.js";
import { DashboardService } from "../../application/services/dashboardService.js";
import { VariableExpenseService } from "../../application/services/variableExpenseService.js";
import { FixedExpenseService } from "../../application/services/fixedExpenseService.js";
import { IncomeService } from "../../application/services/incomeService.js";
import { MonthlyPlanService } from "../../application/services/monthlyPlanService.js";
import { MonthlyReflectionService } from "../../application/services/monthlyReflectionService.js";
import { UserSettingsService } from "../../application/services/userSettingsService.js";
import { UnitOfWorkInterface } from "../../application/ports/repositories/unitOfWorkInterface.js";
import "./api/v1/docs/registry.js";
import { createV1Routes } from "./api/v1/routes/index.js";
import { createParseUserSessionMiddleware } from "./middlewares/auth.js";
import { createCorsMiddleware } from "./middlewares/cors.js";
import { createGlobalErrorHandler, ErrorHandlerStrategy } from "./middlewares/errors.js";
import { createRequestLoggerMiddleware } from "./middlewares/observability.js";
import { securityHeadersMiddleware } from "./middlewares/security.js";

export interface HttpConfig {
  corsOrigin: readonly string[];
  nodeEnv: string;
  authCookieMaxAgeMs: number;
}

export interface ExpressAppDependencies {
  unitOfWork: UnitOfWorkInterface;
  tokenService: TokenServiceInterface;
  logger: LoggerInterface;
  httpConfig: HttpConfig;
  errorStrategies?: ErrorHandlerStrategy[];
  authApplicationService: AuthService;
  monthlyPlanApplicationService: MonthlyPlanService;
  incomeApplicationService: IncomeService;
  fixedExpenseApplicationService: FixedExpenseService;
  variableExpenseApplicationService: VariableExpenseService;
  monthlyReflectionApplicationService: MonthlyReflectionService;
  dashboardApplicationService: DashboardService;
  userSettingsApplicationService: UserSettingsService;
}

export function createExpressApp(dependencies: ExpressAppDependencies): Express {
  const app = express();
  app.set("trust proxy", 1);

  app.use(
    createCorsMiddleware(
      dependencies.httpConfig.corsOrigin,
      dependencies.httpConfig.nodeEnv
    )
  );
  app.use(securityHeadersMiddleware);
  app.use(createRequestLoggerMiddleware(dependencies.logger));

  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());
  app.use(
    createParseUserSessionMiddleware(dependencies.tokenService, dependencies.unitOfWork)
  );

  app.use("/api/v1", createV1Routes(dependencies));

  app.use("/api", (_req, res) => {
    res.status(404).json({
      success: false,
      code: "NOT_FOUND",
      message: "API endpoint not found.",
      error: "API endpoint not found.",
    });
  });

  app.use(
    createGlobalErrorHandler(dependencies.logger, dependencies.errorStrategies)
  );

  return app;
}
