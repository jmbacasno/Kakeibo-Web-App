import { IncomeEntity } from "../../../domain/entities/income/index.js";
import { Decimal } from "../../../domain/valueObjects/decimal.js";

export interface IncomeRepositoryInterface {
  findManyByPlanIdAndUserId(planId: number, userId: number): Promise<IncomeEntity[]>;
  findByIdAndUserId(id: number, userId: number): Promise<IncomeEntity | null>;
  create(data: {
    monthlyPlanId: number;
    source: string;
    amount: Decimal;
  }): Promise<IncomeEntity>;
  update(
    id: number,
    data: {
      source?: string;
      amount?: Decimal;
    }
  ): Promise<IncomeEntity>;
  delete(id: number): Promise<void>;
}
