import { FixedExpenseEntity } from "../../../domain/entities/fixedExpense/index.js";
import { Decimal } from "../../../domain/valueObjects/decimal.js";

export interface FixedExpenseRepositoryInterface {
  findManyByPlanIdAndUserId(planId: string, userId: string): Promise<FixedExpenseEntity[]>;
  findByIdAndUserId(id: string, userId: string): Promise<FixedExpenseEntity | null>;
  create(data: {
    monthlyPlanId: string;
    title: string;
    amount: Decimal;
  }): Promise<FixedExpenseEntity>;
  update(
    id: string,
    data: {
      title?: string;
      amount?: Decimal;
    }
  ): Promise<FixedExpenseEntity>;
  delete(id: string): Promise<void>;
}
