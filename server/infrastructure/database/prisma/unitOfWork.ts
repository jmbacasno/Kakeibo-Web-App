import { FixedExpenseRepositoryInterface } from "../../../application/ports/repositories/fixedExpenseRepositoryInterface.js";
import { IncomeRepositoryInterface } from "../../../application/ports/repositories/incomeRepositoryInterface.js";
import { MonthlyPlanRepositoryInterface } from "../../../application/ports/repositories/monthlyPlanRepositoryInterface.js";
import { MonthlyReflectionRepositoryInterface } from "../../../application/ports/repositories/monthlyReflectionRepositoryInterface.js";
import { UnitOfWorkInterface } from "../../../application/ports/repositories/unitOfWorkInterface.js";
import { UserRepositoryInterface } from "../../../application/ports/repositories/userRepositoryInterface.js";
import { UserSettingsRepositoryInterface } from "../../../application/ports/repositories/userSettingsRepositoryInterface.js";
import { VariableExpenseRepositoryInterface } from "../../../application/ports/repositories/variableExpenseRepositoryInterface.js";
import { prisma } from "./client.js";
import { FixedExpenseRepository } from "./repositories/fixedExpenseRepository.js";
import { IncomeRepository } from "./repositories/incomeRepository.js";
import { MonthlyPlanRepository } from "./repositories/monthlyPlanRepository.js";
import { MonthlyReflectionRepository } from "./repositories/monthlyReflectionRepository.js";
import { UserRepository } from "./repositories/userRepository.js";
import { UserSettingsRepository } from "./repositories/userSettingsRepository.js";
import { VariableExpenseRepository } from "./repositories/variableExpenseRepository.js";

export class UnitOfWork implements UnitOfWorkInterface {
  public users: UserRepositoryInterface;
  public monthlyPlans: MonthlyPlanRepositoryInterface;
  public incomes: IncomeRepositoryInterface;
  public fixedExpenses: FixedExpenseRepositoryInterface;
  public variableExpenses: VariableExpenseRepositoryInterface;
  public monthlyReflections: MonthlyReflectionRepositoryInterface;
  public userSettings: UserSettingsRepositoryInterface;

  constructor(
    users?: UserRepositoryInterface,
    monthlyPlans?: MonthlyPlanRepositoryInterface,
    incomes?: IncomeRepositoryInterface,
    fixedExpenses?: FixedExpenseRepositoryInterface,
    variableExpenses?: VariableExpenseRepositoryInterface,
    monthlyReflections?: MonthlyReflectionRepositoryInterface,
    userSettings?: UserSettingsRepositoryInterface
  ) {
    this.users = users || new UserRepository();
    this.monthlyPlans = monthlyPlans || new MonthlyPlanRepository();
    this.incomes = incomes || new IncomeRepository();
    this.fixedExpenses = fixedExpenses || new FixedExpenseRepository();
    this.variableExpenses = variableExpenses || new VariableExpenseRepository();
    this.monthlyReflections = monthlyReflections || new MonthlyReflectionRepository();
    this.userSettings = userSettings || new UserSettingsRepository();
  }

  async runInTransaction<T>(work: (uow: UnitOfWorkInterface) => Promise<T>): Promise<T> {
    return prisma.$transaction(async (tx) => {
      const txUow = new UnitOfWork(
        new UserRepository(tx),
        new MonthlyPlanRepository(tx),
        new IncomeRepository(tx),
        new FixedExpenseRepository(tx),
        new VariableExpenseRepository(tx),
        new MonthlyReflectionRepository(tx),
        new UserSettingsRepository(tx)
      );
      return work(txUow);
    });
  }
}
