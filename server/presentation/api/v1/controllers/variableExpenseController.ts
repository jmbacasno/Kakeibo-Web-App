import { Request, Response } from "express";
import { VariableExpenseService } from "../../../../application/services/variableExpenseService.js";
import { AuthenticatedRequest } from "../../../middlewares/auth.js";
import { parseSchema } from "../../../middlewares/validation.js";
import {
  createVariableExpenseSchema,
  listVariableExpensesQuerySchema,
  updateVariableExpenseSchema,
} from "../schemas/variableExpenseSchemas.js";

export class VariableExpenseController {
  constructor(private readonly variableExpenseService: VariableExpenseService) {}

  listVariableExpenses = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const query = parseSchema(listVariableExpensesQuerySchema, req.query || {});
    const result = await this.variableExpenseService.listVariableExpenses(authReq.user!.id, query);
    res.json({
      success: true,
      data: result,
    });
  };

  getVariableExpenseById = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const expense = await this.variableExpenseService.getVariableExpenseById(
      authReq.user!.id,
      Number(req.params.id)
    );
    res.json({
      success: true,
      data: { expense },
    });
  };

  createVariableExpense = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const data = parseSchema(createVariableExpenseSchema, req.body);
    const expense = await this.variableExpenseService.createVariableExpense(
      authReq.user!.id,
      data
    );
    res.status(201).json({
      success: true,
      data: { expense },
    });
  };

  updateVariableExpense = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const data = parseSchema(updateVariableExpenseSchema, req.body);
    const expense = await this.variableExpenseService.updateVariableExpense(
      authReq.user!.id,
      Number(req.params.id),
      data
    );
    res.json({
      success: true,
      data: { expense },
    });
  };

  deleteVariableExpense = async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    await this.variableExpenseService.deleteVariableExpense(
      authReq.user!.id,
      Number(req.params.id)
    );
    res.json({
      success: true,
      data: { message: "Variable expense deleted." },
    });
  };
}
