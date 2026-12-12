import { Request, Response } from "express";
import { MonthlyPlanService } from "../../../../../application/services/monthlyPlanService.js";
import { AuthenticatedRequest } from "../../../middlewares/auth.js";
import { parseSchema } from "../../../middlewares/validation.js";
import {
  createMonthlyPlanSchema,
  currentMonthlyPlanQuerySchema,
  updateMonthlyPlanSchema,
} from "../schemas/monthlyPlanSchemas.js";

export class MonthlyPlanController {
  constructor(private readonly monthlyPlanService: MonthlyPlanService) {}

  listMonthlyPlans = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const plans = await this.monthlyPlanService.listPlans(authReq.user!.id);
    res.json({
      success: true,
      data: { plans },
    });
  };

  getCurrentMonthlyPlan = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const query = parseSchema(currentMonthlyPlanQuerySchema, req.query || {});
    const plan = await this.monthlyPlanService.getCurrentPlan(authReq.user!.id, query);
    res.json({
      success: true,
      data: { plan },
    });
  };

  getMonthlyPlanById = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const plan = await this.monthlyPlanService.getPlanById(
      authReq.user!.id,
      req.params.id
    );
    res.json({
      success: true,
      data: { plan },
    });
  };

  getMonthlyPlanSummary = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const summary = await this.monthlyPlanService.getPlanSummary(
      authReq.user!.id,
      req.params.id
    );
    res.json({
      success: true,
      data: { summary },
    });
  };

  createMonthlyPlan = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const data = parseSchema(createMonthlyPlanSchema, req.body);
    const plan = await this.monthlyPlanService.createPlan(authReq.user!.id, data);
    res.status(201).json({
      success: true,
      data: { plan },
    });
  };

  updateMonthlyPlan = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const data = parseSchema(updateMonthlyPlanSchema, req.body);
    const plan = await this.monthlyPlanService.updatePlan(
      authReq.user!.id,
      req.params.id,
      data
    );
    res.json({
      success: true,
      data: { plan },
    });
  };
}
