import { Request, Response } from "express";
import { FixedExpenseService } from "../../../../application/services/fixedExpenseService.js";
import { AuthenticatedRequest } from "../../../middlewares/auth.js";
import { parseSchema } from "../../../middlewares/validation.js";
import {
  createFixedExpenseSchema,
  listFixedExpensesQuerySchema,
  updateFixedExpenseSchema,
} from "../schemas/fixedExpenseSchemas.js";

export class FixedExpenseController {
  constructor(private readonly fixedExpenseService: FixedExpenseService) {}

  listFixedExpenses = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const query = parseSchema(listFixedExpensesQuerySchema, req.query || {});
    const fixedExpenses = await this.fixedExpenseService.listFixedExpenses(
      authReq.user!.id,
      query
    );
    res.json({
      success: true,
      data: { fixedExpenses },
    });
  };

  getFixedExpenseById = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const fixedExpense = await this.fixedExpenseService.getFixedExpenseById(
      authReq.user!.id,
      Number(req.params.id)
    );
    res.json({
      success: true,
      data: { fixedExpense },
    });
  };

  createFixedExpense = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const data = parseSchema(createFixedExpenseSchema, req.body);
    const fixedExpense = await this.fixedExpenseService.createFixedExpense(
      authReq.user!.id,
      data
    );
    res.status(201).json({
      success: true,
      data: { fixedExpense },
    });
  };

  updateFixedExpense = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const data = parseSchema(updateFixedExpenseSchema, req.body);
    const fixedExpense = await this.fixedExpenseService.updateFixedExpense(
      authReq.user!.id,
      Number(req.params.id),
      data
    );
    res.json({
      success: true,
      data: { fixedExpense },
    });
  };

  deleteFixedExpense = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    await this.fixedExpenseService.deleteFixedExpense(
      authReq.user!.id,
      Number(req.params.id)
    );
    res.json({
      success: true,
      data: { message: "Fixed expense deleted." },
    });
  };
}
