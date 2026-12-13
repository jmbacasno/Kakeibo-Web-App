import { OpenApiGeneratorV3, OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import type { OpenAPIObject } from "openapi3-ts/oas30";
import { z } from "zod";
import { registerCommonResponses } from "../../docs/commonResponses.js";
import { registerAuthDocs } from "./auth/auth.docs.js";
import { registerDashboardDocs } from "./dashboard/dashboard.docs.js";
import { registerFixedExpenseDocs } from "./fixedExpenses/fixedExpense.docs.js";
import { registerIncomeDocs } from "./incomes/income.docs.js";
import { registerMonthlyPlanDocs } from "./monthlyPlans/monthlyPlan.docs.js";
import { registerMonthlyReflectionDocs } from "./monthlyReflections/monthlyReflection.docs.js";
import { registerSystemDocs } from "./system/system.docs.js";
import { registerUserSettingsDocs } from "./userSettings/userSettings.docs.js";
import { registerVariableExpenseDocs } from "./variableExpenses/variableExpense.docs.js";

const authSecurity: Array<Record<string, string[]>> = [
  { BearerAuth: [] },
  { CookieAuth: [] },
];

const idParamsSchema = z.object({
  id: z
    .string()
    .uuid()
    .openapi({
      param: {
        name: "id",
        in: "path",
        description: "UUID resource identifier",
      },
      example: "00000000-0000-4000-8000-000000000001",
    }),
});

export interface V1DocsContext {
  registry: OpenAPIRegistry;
  authSecurity: Array<Record<string, string[]>>;
  idParamsSchema: typeof idParamsSchema;
}

let cachedSpec: OpenAPIObject | null = null;

export function buildV1Spec(): OpenAPIObject {
  if (cachedSpec) {
    return cachedSpec;
  }

  const registry = new OpenAPIRegistry();

  registry.registerComponent("securitySchemes", "BearerAuth", {
    type: "http",
    scheme: "bearer",
    bearerFormat: "JWT",
    description: "JWT Bearer token passed in Authorization header.",
  });

  registry.registerComponent("securitySchemes", "CookieAuth", {
    type: "apiKey",
    in: "cookie",
    name: "kakeibo_token",
    description: "HTTP-only cookie containing JWT session token.",
  });

  registerCommonResponses(registry);

  const context: V1DocsContext = {
    registry,
    authSecurity,
    idParamsSchema,
  };

  registerSystemDocs(context);
  registerAuthDocs(context);
  registerDashboardDocs(context);
  registerMonthlyPlanDocs(context);
  registerIncomeDocs(context);
  registerFixedExpenseDocs(context);
  registerVariableExpenseDocs(context);
  registerMonthlyReflectionDocs(context);
  registerUserSettingsDocs(context);

  const generator = new OpenApiGeneratorV3(registry.definitions);

  cachedSpec = generator.generateDocument({
    openapi: "3.0.0",
    info: {
      title: "Kakeibo Personal Finance API",
      version: "2.0.0",
      description:
        "RESTful API for traditional Japanese Kakeibo personal finance: authentication, monthly plans with four pillar budgets (Needs, Wants, Culture, Unexpected), multiple incomes, fixed expenses, variable expenses, month-end reflections, dashboard analytics, and user settings.",
    },
    servers: [
      {
        url: "/api/v1",
        description: "Primary versioned API base path",
      },
    ],
    tags: [
      { name: "System", description: "Service health and diagnostics" },
      { name: "Auth", description: "Registration, authentication, and current session" },
      { name: "Dashboard", description: "Aggregated monthly overview and Kakeibo analytics" },
      { name: "MonthlyPlans", description: "Monthly plans with savings goal and four Kakeibo pillar budgets" },
      { name: "Incomes", description: "Income sources linked to a monthly plan" },
      { name: "FixedExpenses", description: "Fixed recurring monthly expenses linked to a monthly plan" },
      { name: "VariableExpenses", description: "Variable expense entries across Needs, Wants, Culture, and Unexpected" },
      { name: "MonthlyReflections", description: "Month-end Kakeibo reflections" },
      { name: "UserSettings", description: "User display, currency, locale, and theme preferences" },
    ],
  });

  return cachedSpec;
}
