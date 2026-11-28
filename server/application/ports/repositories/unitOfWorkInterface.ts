import { FixedExpenseRepositoryInterface } from "./fixedExpenseRepositoryInterface.js";
import { IncomeRepositoryInterface } from "./incomeRepositoryInterface.js";
import { VariableExpenseRepositoryInterface } from "./variableExpenseRepositoryInterface.js";
import { MonthlyPlanRepositoryInterface } from "./monthlyPlanRepositoryInterface.js";
import { MonthlyReflectionRepositoryInterface } from "./monthlyReflectionRepositoryInterface.js";
import { UserRepositoryInterface } from "./userRepositoryInterface.js";
import { UserSettingsRepositoryInterface } from "./userSettingsRepositoryInterface.js";

export interface UnitOfWorkInterface {
  users: UserRepositoryInterface;
  userSettings: UserSettingsRepositoryInterface;
  monthlyPlans: MonthlyPlanRepositoryInterface;
  incomes: IncomeRepositoryInterface;
  fixedExpenses: FixedExpenseRepositoryInterface;
  variableExpenses: VariableExpenseRepositoryInterface;
  monthlyReflections: MonthlyReflectionRepositoryInterface;
  runInTransaction<T>(work: (uow: UnitOfWorkInterface) => Promise<T>): Promise<T>;
}
