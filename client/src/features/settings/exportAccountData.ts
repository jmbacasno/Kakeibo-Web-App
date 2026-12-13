import type {
  Expense,
  FixedExpense,
  Income,
  KakeiboCategory,
  MonthlyPlan,
  MonthlyReflection,
  ReflectionStatus,
  User,
  UserSettings,
} from '../../types/models';
import { expenseService } from '../expenses/expenseService';
import { planService } from '../plans/planService';
import { reflectionService } from '../reflections/reflectionService';
import { settingsService } from './settingsService';

export type ExportedSettings = Omit<UserSettings, 'userId'>;

export interface ExportedAccount {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  createdAt: string | null;
  updatedAt: string | null;
  settings: ExportedSettings;
}

export interface ExportedOverview {
  planCount: number;
  incomeCount: number;
  fixedExpenseCount: number;
  variableExpenseCount: number;
  reflectionCount: number;
  completedReflectionCount: number;
}

export interface ExportedBudgets {
  savingsGoal: number;
  needs: number;
  wants: number;
  culture: number;
  unexpected: number;
}

export interface ExportedPlanSummary {
  totalIncome: number;
  totalFixedExpenses: number;
  totalVariableExpenses: number;
  totalExpenses: number;
  actualSavings: number;
  byCategory: Record<KakeiboCategory, number>;
}

export type ExportedIncome = Omit<Income, 'monthlyPlanId'>;
export type ExportedFixedExpense = Omit<FixedExpense, 'monthlyPlanId'>;
export type ExportedVariableExpense = Omit<Expense, 'monthlyPlanId'>;

export interface ExportedReflection {
  id: string;
  status: ReflectionStatus;
  completedAt: string | null;
  incomeNote: string | null;
  savingsNote: string | null;
  spendingNote: string | null;
  improvementNote: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface ExportedMonthlyPlanAggregate {
  id: string;
  year: number;
  month: number;
  createdAt: string | null;
  updatedAt: string | null;
  budgets: ExportedBudgets;
  summary: ExportedPlanSummary;
  incomes: ExportedIncome[];
  fixedExpenses: ExportedFixedExpense[];
  variableExpenses: ExportedVariableExpense[];
  reflection: ExportedReflection | null;
}

export interface AccountDataExportPayload {
  version: 1;
  exportedAt: string;
  account: ExportedAccount;
  overview: ExportedOverview;
  monthlyPlans: ExportedMonthlyPlanAggregate[];
}

function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function sumAmounts(items: ReadonlyArray<{ amount: number }>): number {
  return roundCurrency(items.reduce((sum, item) => sum + item.amount, 0));
}

function stripPlanId<T extends { monthlyPlanId: string }>(
  item: T
): Omit<T, 'monthlyPlanId'> {
  const { monthlyPlanId: _monthlyPlanId, ...rest } = item;
  return rest;
}

function toExportedSettings(settings: UserSettings): ExportedSettings {
  const { userId: _userId, ...rest } = settings;
  return rest;
}

function toExportedReflection(
  reflection: MonthlyReflection | undefined
): ExportedReflection | null {
  if (!reflection) return null;
  return {
    id: reflection.id,
    status: reflection.status,
    completedAt: reflection.completedAt,
    incomeNote: reflection.incomeNote,
    savingsNote: reflection.savingsNote,
    spendingNote: reflection.spendingNote,
    improvementNote: reflection.improvementNote,
    createdAt: reflection.createdAt,
    updatedAt: reflection.updatedAt,
  };
}

function buildCategoryTotals(
  expenses: ReadonlyArray<ExportedVariableExpense>
): Record<KakeiboCategory, number> {
  const totals: Record<KakeiboCategory, number> = {
    NEEDS: 0,
    WANTS: 0,
    CULTURE: 0,
    UNEXPECTED: 0,
  };

  for (const expense of expenses) {
    totals[expense.category] = roundCurrency(
      totals[expense.category] + expense.amount
    );
  }

  return totals;
}

function buildPlanAggregate(
  plan: MonthlyPlan,
  expenses: Expense[],
  reflection: MonthlyReflection | undefined
): ExportedMonthlyPlanAggregate {
  const incomes = plan.incomes.map(stripPlanId);
  const fixedExpenses = plan.fixedExpenses.map(stripPlanId);
  const variableExpenses = expenses.map(stripPlanId);

  const totalIncome = sumAmounts(incomes);
  const totalFixedExpenses = sumAmounts(fixedExpenses);
  const totalVariableExpenses = sumAmounts(variableExpenses);
  const totalExpenses = roundCurrency(totalFixedExpenses + totalVariableExpenses);
  const actualSavings = roundCurrency(totalIncome - totalExpenses);

  return {
    id: plan.id,
    year: plan.year,
    month: plan.month,
    createdAt: plan.createdAt,
    updatedAt: plan.updatedAt,
    budgets: {
      savingsGoal: plan.savingsGoal,
      needs: plan.needsBudget,
      wants: plan.wantsBudget,
      culture: plan.cultureBudget,
      unexpected: plan.unexpectedBudget,
    },
    summary: {
      totalIncome,
      totalFixedExpenses,
      totalVariableExpenses,
      totalExpenses,
      actualSavings,
      byCategory: buildCategoryTotals(variableExpenses),
    },
    incomes,
    fixedExpenses,
    variableExpenses,
    reflection: toExportedReflection(reflection),
  };
}

export function buildAccountDataExportPayload(params: {
  user: User;
  settings: UserSettings;
  monthlyPlans: MonthlyPlan[];
  variableExpenses: Expense[];
  monthlyReflections: MonthlyReflection[];
  exportedAt?: string;
}): AccountDataExportPayload {
  const {
    user,
    settings,
    monthlyPlans,
    variableExpenses,
    monthlyReflections,
    exportedAt = new Date().toISOString(),
  } = params;

  const expensesByPlanId = new Map<string, Expense[]>();
  for (const expense of variableExpenses) {
    const bucket = expensesByPlanId.get(expense.monthlyPlanId);
    if (bucket) {
      bucket.push(expense);
    } else {
      expensesByPlanId.set(expense.monthlyPlanId, [expense]);
    }
  }

  const reflectionByPlanId = new Map<string, MonthlyReflection>();
  for (const reflection of monthlyReflections) {
    reflectionByPlanId.set(reflection.monthlyPlanId, reflection);
  }

  const sortedPlans = [...monthlyPlans].sort(
    (a, b) => b.year - a.year || b.month - a.month
  );

  const planAggregates = sortedPlans.map((plan) =>
    buildPlanAggregate(
      plan,
      expensesByPlanId.get(plan.id) ?? [],
      reflectionByPlanId.get(plan.id)
    )
  );

  const incomeCount = planAggregates.reduce(
    (sum, plan) => sum + plan.incomes.length,
    0
  );
  const fixedExpenseCount = planAggregates.reduce(
    (sum, plan) => sum + plan.fixedExpenses.length,
    0
  );
  const variableExpenseCount = planAggregates.reduce(
    (sum, plan) => sum + plan.variableExpenses.length,
    0
  );
  const reflectionCount = planAggregates.filter(
    (plan) => plan.reflection !== null
  ).length;
  const completedReflectionCount = planAggregates.filter(
    (plan) => plan.reflection?.status === 'COMPLETED'
  ).length;

  return {
    version: 1,
    exportedAt,
    account: {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      settings: toExportedSettings(settings),
    },
    overview: {
      planCount: planAggregates.length,
      incomeCount,
      fixedExpenseCount,
      variableExpenseCount,
      reflectionCount,
      completedReflectionCount,
    },
    monthlyPlans: planAggregates,
  };
}

function buildExportFilename(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `kakeibo-export-${y}-${m}-${d}.json`;
}

function downloadJsonFile(filename: string, payload: unknown): void {
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  try {
    anchor.click();
  } finally {
    document.body.removeChild(anchor);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

export async function exportAccountData(user: User): Promise<void> {
  const [settings, monthlyPlans, variableExpenses, monthlyReflections] =
    await Promise.all([
      settingsService.getSettings(),
      planService.fetchAll(),
      expenseService.fetchAllForUser({ sortBy: 'date', sortOrder: 'desc' }),
      reflectionService.fetchAll(),
    ]);

  const payload = buildAccountDataExportPayload({
    user,
    settings,
    monthlyPlans,
    variableExpenses,
    monthlyReflections,
  });

  downloadJsonFile(buildExportFilename(), payload);
}
