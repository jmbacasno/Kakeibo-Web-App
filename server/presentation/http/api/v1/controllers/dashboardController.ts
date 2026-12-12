import { Request, Response } from "express";
import { DashboardService } from "../../../../../application/services/dashboardService.js";
import { AuthenticatedRequest } from "../../../middlewares/auth.js";
import { parseSchema } from "../../../middlewares/validation.js";
import { dashboardQuerySchema } from "../schemas/dashboardSchemas.js";

export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  getDashboard = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const query = parseSchema(dashboardQuerySchema, req.query || {});
    const dashboard = await this.dashboardService.getDashboard(
      authReq.user!.id,
      query
    );
    res.json({
      success: true,
      data: dashboard,
    });
  };
}
