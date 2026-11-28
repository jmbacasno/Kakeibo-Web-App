import { Request, Response } from "express";
import { MonthlyPlanService } from "../../../../application/services/monthlyPlanService.js";
import { AuthenticatedRequest } from "../../../middlewares/auth.js";
import { parseSchema } from "../../../middlewares/validation.js";
import {
  createPlanSchema,
  currentPlanQuerySchema,
  updatePlanSchema,
} from "../schemas/monthlyPlanSchemas.js";

export class PlanController {
  constructor(private readonly monthlyPlanService: MonthlyPlanService) {}

  listPlans = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const plans = await this.monthlyPlanService.listPlans(authReq.user!.id);
    res.json({
      success: true,
      data: { plans },
    });
  };

  getCurrentPlan = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const query = parseSchema(currentPlanQuerySchema, req.query || {});
    const plan = await this.monthlyPlanService.getCurrentPlan(authReq.user!.id, query);
    res.json({
      success: true,
      data: { plan },
    });
  };

  getPlanById = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const plan = await this.monthlyPlanService.getPlanById(
      authReq.user!.id,
      Number(req.params.id)
    );
    res.json({
      success: true,
      data: { plan },
    });
  };

  getPlanSummary = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const summary = await this.monthlyPlanService.getPlanSummary(
      authReq.user!.id,
      Number(req.params.id)
    );
    res.json({
      success: true,
      data: { summary },
    });
  };

  createPlan = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const data = parseSchema(createPlanSchema, req.body);
    const plan = await this.monthlyPlanService.createPlan(authReq.user!.id, data);
    res.status(201).json({
      success: true,
      data: { plan },
    });
  };

  updatePlan = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const data = parseSchema(updatePlanSchema, req.body);
    const plan = await this.monthlyPlanService.updatePlan(
      authReq.user!.id,
      Number(req.params.id),
      data
    );
    res.json({
      success: true,
      data: { plan },
    });
  };
}
