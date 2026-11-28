import { Request, Response } from "express";
import { IncomeService } from "../../../../application/services/incomeService.js";
import { AuthenticatedRequest } from "../../../middlewares/auth.js";
import { parseSchema } from "../../../middlewares/validation.js";
import {
  createIncomeSchema,
  listIncomesQuerySchema,
  updateIncomeSchema,
} from "../schemas/incomeSchemas.js";

export class IncomeController {
  constructor(private readonly incomeService: IncomeService) {}

  listIncomes = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const query = parseSchema(listIncomesQuerySchema, req.query || {});
    const incomes = await this.incomeService.listIncomes(authReq.user!.id, query);
    res.json({
      success: true,
      data: { incomes },
    });
  };

  getIncomeById = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const income = await this.incomeService.getIncomeById(
      authReq.user!.id,
      Number(req.params.id)
    );
    res.json({
      success: true,
      data: { income },
    });
  };

  createIncome = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const data = parseSchema(createIncomeSchema, req.body);
    const income = await this.incomeService.createIncome(authReq.user!.id, data);
    res.status(201).json({
      success: true,
      data: { income },
    });
  };

  updateIncome = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const data = parseSchema(updateIncomeSchema, req.body);
    const income = await this.incomeService.updateIncome(
      authReq.user!.id,
      Number(req.params.id),
      data
    );
    res.json({
      success: true,
      data: { income },
    });
  };

  deleteIncome = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    await this.incomeService.deleteIncome(authReq.user!.id, Number(req.params.id));
    res.json({
      success: true,
      data: { message: "Income entry deleted." },
    });
  };
}
