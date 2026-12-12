import { AuthService } from "./application/services/authService.js";
import { DashboardService } from "./application/services/dashboardService.js";
import { VariableExpenseService } from "./application/services/variableExpenseService.js";
import { FixedExpenseService } from "./application/services/fixedExpenseService.js";
import { IncomeService } from "./application/services/incomeService.js";
import { MonthlyPlanService } from "./application/services/monthlyPlanService.js";
import { MonthlyReflectionService } from "./application/services/monthlyReflectionService.js";
import { UserSettingsService } from "./application/services/userSettingsService.js";
import { Settings } from "./infrastructure/config/settings.js";
import { prismaErrorStrategy } from "./infrastructure/database/prisma/prismaErrorStrategy.js";
import { UnitOfWork } from "./infrastructure/database/prisma/unitOfWork.js";
import { PinoLogger } from "./infrastructure/logging/pinoLogger.js";
import { BcryptPasswordHasher } from "./infrastructure/security/bcryptPasswordHasher.js";
import { JwtTokenService } from "./infrastructure/security/jwtTokenService.js";
import { ExpressAppDependencies } from "./presentation/http/app.js";

export function createDependencies(settings: Settings): ExpressAppDependencies {
  const unitOfWork = new UnitOfWork();
  const passwordHasher = new BcryptPasswordHasher(settings.bcryptSaltRounds);
  const tokenService = new JwtTokenService(
    settings.jwtSecret,
    settings.jwtAlgorithm,
    settings.jwtExpiresMinutes,
    {
      issuer: settings.jwtIssuer,
      audience: settings.jwtAudience,
    }
  );
  const logger = new PinoLogger(settings.logLevel, settings.logFormat, settings.nodeEnv);

  return {
    unitOfWork,
    tokenService,
    logger,
    httpConfig: {
      corsOrigin: settings.corsOriginsList,
      nodeEnv: settings.nodeEnv,
      authCookieMaxAgeMs: settings.jwtExpiresMinutes * 60 * 1000,
    },
    errorStrategies: [prismaErrorStrategy],
    authApplicationService: new AuthService(unitOfWork, passwordHasher, tokenService),
    monthlyPlanApplicationService: new MonthlyPlanService(unitOfWork),
    incomeApplicationService: new IncomeService(unitOfWork),
    fixedExpenseApplicationService: new FixedExpenseService(unitOfWork),
    variableExpenseApplicationService: new VariableExpenseService(unitOfWork),
    monthlyReflectionApplicationService: new MonthlyReflectionService(unitOfWork),
    dashboardApplicationService: new DashboardService(unitOfWork),
    userSettingsApplicationService: new UserSettingsService(unitOfWork),
  };
}
