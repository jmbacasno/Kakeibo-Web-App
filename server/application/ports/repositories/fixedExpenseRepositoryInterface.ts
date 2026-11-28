import { FixedExpenseEntity } from "../../../domain/entities/fixedExpense/index.js";
import { Decimal } from "../../../domain/valueObjects/decimal.js";

export interface FixedExpenseRepositoryInterface {
  findManyByPlanIdAndUserId(planId: number, userId: number): Promise<FixedExpenseEntity[]>;
  findByIdAndUserId(id: number, userId: number): Promise<FixedExpenseEntity | null>;
  create(data: {
    monthlyPlanId: number;
    title: string;
    amount: Decimal;
  }): Promise<FixedExpenseEntity>;
  update(
    id: number,
    data: {
      title?: string;
      amount?: Decimal;
    }
  ): Promise<FixedExpenseEntity>;
  delete(id: number): Promise<void>;
}
