import { OpenApiGeneratorV3 } from "@asteasolutions/zod-to-openapi";
import type { OpenAPIObject } from "openapi3-ts/oas30";
import { registerCommonResponses } from "../../../docs/commonResponses.js";
import { registry } from "./registry.js";
import { registerAuthDocs } from "./paths/authDocs.js";
import { registerDashboardDocs } from "./paths/dashboardDocs.js";
import { registerFixedExpenseDocs } from "./paths/fixedExpenseDocs.js";
import { registerIncomeDocs } from "./paths/incomeDocs.js";
import { registerMonthlyPlanDocs } from "./paths/monthlyPlanDocs.js";
import { registerMonthlyReflectionDocs } from "./paths/monthlyReflectionDocs.js";
import { registerUserSettingsDocs } from "./paths/userSettingsDocs.js";
import { registerSystemDocs } from "./paths/systemDocs.js";
import { registerVariableExpenseDocs } from "./paths/variableExpenseDocs.js";

let cachedSpec: OpenAPIObject | null = null;

export function buildV1Spec(): OpenAPIObject {
  if (cachedSpec) {
    return cachedSpec;
  }

  registerCommonResponses(registry);
  registerSystemDocs(registry);
  registerAuthDocs(registry);
  registerDashboardDocs(registry);
  registerMonthlyPlanDocs(registry);
  registerIncomeDocs(registry);
  registerFixedExpenseDocs(registry);
  registerVariableExpenseDocs(registry);
  registerMonthlyReflectionDocs(registry);
  registerUserSettingsDocs(registry);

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
