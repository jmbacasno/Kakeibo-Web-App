import { Request, Response } from "express";
import { MonthlyReflectionService } from "../../../../../application/services/monthlyReflectionService.js";
import { AuthenticatedRequest } from "../../../middlewares/auth.js";
import { parseSchema } from "../../../middlewares/validation.js";
import {
  createMonthlyReflectionSchema,
  listMonthlyReflectionsQuerySchema,
  updateMonthlyReflectionSchema,
} from "../schemas/monthlyReflectionSchemas.js";

export class MonthlyReflectionController {
  constructor(private readonly monthlyReflectionService: MonthlyReflectionService) {}

  listMonthlyReflections = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const query = parseSchema(listMonthlyReflectionsQuerySchema, req.query || {});
    const reflections = await this.monthlyReflectionService.listReflections(
      authReq.user!.id,
      query
    );
    res.json({
      success: true,
      data: { reflections },
    });
  };

  getMonthlyReflectionById = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const reflection = await this.monthlyReflectionService.getReflectionById(
      authReq.user!.id,
      req.params.id
    );
    res.json({
      success: true,
      data: { reflection },
    });
  };

  createMonthlyReflection = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const data = parseSchema(createMonthlyReflectionSchema, req.body);
    const reflection = await this.monthlyReflectionService.createReflection(
      authReq.user!.id,
      data
    );
    res.status(201).json({
      success: true,
      data: { reflection },
    });
  };

  updateMonthlyReflection = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const data = parseSchema(updateMonthlyReflectionSchema, req.body);
    const reflection = await this.monthlyReflectionService.updateReflection(
      authReq.user!.id,
      req.params.id,
      data
    );
    res.json({
      success: true,
      data: { reflection },
    });
  };

  deleteMonthlyReflection = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    await this.monthlyReflectionService.deleteReflection(
      authReq.user!.id,
      req.params.id
    );
    res.json({
      success: true,
      data: { message: "Monthly reflection deleted." },
    });
  };
}
