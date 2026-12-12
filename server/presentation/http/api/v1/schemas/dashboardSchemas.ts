import { z } from "zod";
import { DASHBOARD_INCLUDE_OPTIONS } from "../../../../../application/dtos/dashboardDTO.js";
import "../../../middlewares/validation.js";

const includeOptionEnum = z.enum(DASHBOARD_INCLUDE_OPTIONS, {
  error: `Invalid include option. Allowed values: ${DASHBOARD_INCLUDE_OPTIONS.join(", ")}`,
});

const includeQuerySchema = z
  .preprocess((val) => {
    if (val === undefined || val === null) return undefined;

    const rawItems = Array.isArray(val) ? val : [val];
    const parsed: string[] = [];

    for (const item of rawItems) {
      if (typeof item !== "string") {
        return val;
      }
      for (const part of item.split(",")) {
        const trimmed = part.trim();
        if (trimmed.length > 0) {
          parsed.push(trimmed);
        }
      }
    }

    if (parsed.length === 0) return undefined;
    return Array.from(new Set(parsed));
  }, z.array(includeOptionEnum).optional())
  .openapi({
    type: "string",
    description: `Comma-separated dashboard sections to include. Allowed values: ${DASHBOARD_INCLUDE_OPTIONS.join(", ")}. If omitted, all sections are returned.`,
    example:
      "planSummary,categoryBreakdown,dailySpending,weeklySpending,topVariableExpenses,recentVariableExpenses",
  });

export const dashboardQuerySchema = z.object({
  month: z.coerce.number().int().min(1).max(12).optional(),
  year: z.coerce.number().int().min(2000).max(2100).optional(),
  include: includeQuerySchema,
});
