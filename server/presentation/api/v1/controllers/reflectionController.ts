import { Request, Response } from "express";
import { MonthlyReflectionService } from "../../../../application/services/monthlyReflectionService.js";
import { AuthenticatedRequest } from "../../../middlewares/auth.js";
import { parseSchema } from "../../../middlewares/validation.js";
import {
  createReflectionSchema,
  listReflectionsQuerySchema,
  updateReflectionSchema,
} from "../schemas/monthlyReflectionSchemas.js";

export class ReflectionController {
  constructor(private readonly monthlyReflectionService: MonthlyReflectionService) {}

  listReflections = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const query = parseSchema(listReflectionsQuerySchema, req.query || {});
    const reflections = await this.monthlyReflectionService.listReflections(
      authReq.user!.id,
      query
    );
    res.json({
      success: true,
      data: { reflections },
    });
  };

  getReflectionById = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const reflection = await this.monthlyReflectionService.getReflectionById(
      authReq.user!.id,
      Number(req.params.id)
    );
    res.json({
      success: true,
      data: { reflection },
    });
  };

  createReflection = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const data = parseSchema(createReflectionSchema, req.body);
    const reflection = await this.monthlyReflectionService.createReflection(
      authReq.user!.id,
      data
    );
    res.status(201).json({
      success: true,
      data: { reflection },
    });
  };

  updateReflection = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const data = parseSchema(updateReflectionSchema, req.body);
    const reflection = await this.monthlyReflectionService.updateReflection(
      authReq.user!.id,
      Number(req.params.id),
      data
    );
    res.json({
      success: true,
      data: { reflection },
    });
  };

  deleteReflection = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    await this.monthlyReflectionService.deleteReflection(
      authReq.user!.id,
      Number(req.params.id)
    );
    res.json({
      success: true,
      data: { message: "Monthly reflection deleted." },
    });
  };
}
