import { IncomeEntity } from "../../../domain/entities/income/index.js";
import { Decimal } from "../../../domain/valueObjects/decimal.js";

export interface IncomeRepositoryInterface {
  findManyByPlanIdAndUserId(planId: string, userId: string): Promise<IncomeEntity[]>;
  findByIdAndUserId(id: string, userId: string): Promise<IncomeEntity | null>;
  create(data: {
    monthlyPlanId: string;
    source: string;
    amount: Decimal;
  }): Promise<IncomeEntity>;
  update(
    id: string,
    data: {
      source?: string;
      amount?: Decimal;
    }
  ): Promise<IncomeEntity>;
  delete(id: string): Promise<void>;
}
