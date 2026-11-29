import { DomainError } from "../errors.js";
import { VariableExpenseEntity } from "../entities/variableExpense/index.js";
import { MonthlyPlan } from "../entities/monthlyPlan/index.js";
import { CalendarDate } from "../valueObjects/calendarDate.js";
import {
  Decimal,
  DecimalInput,
  sumDecimals,
  toDecimal,
  toDecimalOrZero,
  toNumber,
  ZERO_DECIMAL,
} from "../valueObjects/decimal.js";
import {
  KAKEIBO_CATEGORIES,
  KAKEIBO_CATEGORY_LABELS,
  KakeiboCategory,
} from "../valueObjects/kakeiboCategory.js";

export interface CategoryBreakdownItem {
  category: KakeiboCategory;
  categoryName: string;
  allocatedAmount: number;
  actualSpent: number;
  remainingBudget: number;
  utilizationPercent: number;
  isOverBudget: boolean;
  hasZeroAllocation: boolean;
}

export interface CategoryBreakdownEntry {
  category: KakeiboCategory;
  budgetAllocated: number;
  spentAmount: number;
  remainingAmount: number;
  spentRatio: number;
}

export interface CategorySpendingItem {
  category: KakeiboCategory;
  spentAmount: number;
}

export interface DailySpendingItem {
  day: number;
  date: string;
  totalAmount: number;
  cumulativeAmount: number;
  expenseCount: number;
  spendingByCategory: CategorySpendingItem[];
}

export interface WeeklySpendingItem {
  week: number;
  dateFrom: string;
  dateTo: string;
  totalAmount: number;
  cumulativeAmount: number;
  expenseCount: number;
  spendingByCategory: CategorySpendingItem[];
}

export interface PlanSummaryMetrics {
  totalIncome: number;
  totalFixedExpenses: number;
  savingsGoal: number;
  availableForVariables: number;
  totalAllocatedBudget: number;
  totalVariableExpenses: number;
  totalExpenses: number;
  actualSavings: number;
  savingsProgressPercent: number;
  remainingBudget: number;
  allocationDifference: number;
  allocationExceedsAvailable: boolean;
  overallUtilizationPercent: number;
}

export interface PlanSummaryResult extends PlanSummaryMetrics {
  categoryBreakdown: CategoryBreakdownItem[];
}

export function calculatePercent(
  part: DecimalInput,
  whole: DecimalInput,
  decimalPlaces: number = 2
): number {
  const wholeDecimal = toDecimalOrZero(whole);
  if (wholeDecimal.lte(0)) {
    return 0;
  }
  const partDecimal = toDecimalOrZero(part);
  const percentDecimal = partDecimal.dividedBy(wholeDecimal).times(100);
  return toNumber(percentDecimal, decimalPlaces);
}

type CategoryDecimalMap = Record<KakeiboCategory, Decimal>;

function createEmptyCategoryDecimalMap(): CategoryDecimalMap {
  return {
    NEEDS: ZERO_DECIMAL,
    WANTS: ZERO_DECIMAL,
    CULTURE: ZERO_DECIMAL,
    UNEXPECTED: ZERO_DECIMAL,
  };
}

function toCategorySpendingList(map: CategoryDecimalMap): CategorySpendingItem[] {
  return KAKEIBO_CATEGORIES.map((category) => ({
    category,
    spentAmount: toNumber(map[category]),
  }));
}

export class FinancialCalculator {
  private readonly expenses: VariableExpenseEntity[];

  constructor(
    private readonly persistedMonthlyPlan: MonthlyPlan,
    variableExpenses: VariableExpenseEntity[] = []
  ) {
    if (
      persistedMonthlyPlan.id == null ||
      persistedMonthlyPlan.createdAt == null ||
      persistedMonthlyPlan.updatedAt == null
    ) {
      throw new DomainError(
        "MonthlyPlan must be persisted before creating FinancialCalculator.",
        "UNPERSISTED_MONTHLY_PLAN"
      );
    }
    this.expenses = variableExpenses;
  }

  getTotalIncome(): number {
    return toNumber(this.getTotalIncomeDecimal());
  }

  getTotalFixedExpenses(): number {
    return toNumber(this.getTotalFixedExpensesDecimal());
  }

  getSavingGoals(): number {
    return toNumber(this.persistedMonthlyPlan.targetSavings);
  }

  getSpendableAmount(): number {
    return toNumber(this.getSpendableAmountDecimal());
  }

  getTotalBudgetAllocated(): number {
    return toNumber(this.getTotalBudgetAllocatedDecimal());
  }

  getUnallocatedAmount(): number {
    return toNumber(this.getUnallocatedAmountDecimal());
  }

  getActualSavingsAmount(): number {
    return toNumber(this.getActualSavingsAmountDecimal());
  }

  getCategoryBreakdown(): CategoryBreakdownEntry[] {
    const spendByCategory = createEmptyCategoryDecimalMap();

    for (const exp of this.expenses) {
      const amt = toDecimal(exp.amount);
      spendByCategory[exp.category] = spendByCategory[exp.category].plus(amt);
    }

    return KAKEIBO_CATEGORIES.map((category) => {
      const budgetDec = this.getBudgetFor(category);
      const spentDec = spendByCategory[category];
      const remainingDec = budgetDec.minus(spentDec);
      const spentRatio = budgetDec.lte(0)
        ? 0
        : toNumber(spentDec.dividedBy(budgetDec), 4);

      return {
        category,
        budgetAllocated: toNumber(budgetDec),
        spentAmount: toNumber(spentDec),
        remainingAmount: toNumber(remainingDec),
        spentRatio,
      };
    });
  }

  getDailySpending(): DailySpendingItem[] {
    const period = this.persistedMonthlyPlan.month;
    const daysInMonth = period.daysInMonth();
    const buckets = Array.from({ length: daysInMonth }, () => ({
      total: ZERO_DECIMAL,
      count: 0,
      byCategory: createEmptyCategoryDecimalMap(),
    }));

    for (const exp of this.expenses) {
      if (!exp.date.isInMonth(period)) continue;
      const bucket = buckets[exp.date.day - 1];
      if (!bucket) continue;
      const amt = toDecimal(exp.amount);
      bucket.total = bucket.total.plus(amt);
      bucket.count += 1;
      bucket.byCategory[exp.category] = bucket.byCategory[exp.category].plus(amt);
    }

    let runningTotal = ZERO_DECIMAL;
    return buckets.map((bucket, idx) => {
      const day = idx + 1;
      runningTotal = runningTotal.plus(bucket.total);
      const date = CalendarDate.fromParts(period.year, period.month, day).toISODate();

      return {
        day,
        date,
        totalAmount: toNumber(bucket.total),
        cumulativeAmount: toNumber(runningTotal),
        expenseCount: bucket.count,
        spendingByCategory: toCategorySpendingList(bucket.byCategory),
      };
    });
  }

  getWeeklySpending(firstDayOfWeek: 0 | 1 = 0): WeeklySpendingItem[] {
    const period = this.persistedMonthlyPlan.month;
    const daysInMonth = period.daysInMonth();
    const firstJsDay = new Date(Date.UTC(period.year, period.month - 1, 1)).getUTCDay();
    const leadingBlanks =
      firstDayOfWeek === 1 ? (firstJsDay === 0 ? 6 : firstJsDay - 1) : firstJsDay;
    const totalWeeks = Math.ceil((leadingBlanks + daysInMonth) / 7);

    const buckets = Array.from({ length: totalWeeks }, () => ({
      total: ZERO_DECIMAL,
      count: 0,
      byCategory: createEmptyCategoryDecimalMap(),
    }));

    for (const exp of this.expenses) {
      if (!exp.date.isInMonth(period)) continue;
      const weekIndex = Math.floor((leadingBlanks + (exp.date.day - 1)) / 7);
      const bucket = buckets[weekIndex];
      if (!bucket) continue;
      const amt = toDecimal(exp.amount);
      bucket.total = bucket.total.plus(amt);
      bucket.count += 1;
      bucket.byCategory[exp.category] = bucket.byCategory[exp.category].plus(amt);
    }

    let runningTotal = ZERO_DECIMAL;
    return buckets.map((bucket, idx) => {
      const week = idx + 1;
      const startGridIdx = idx * 7;
      const endGridIdx = startGridIdx + 6;
      const firstDay = Math.max(1, startGridIdx - leadingBlanks + 1);
      const lastDay = Math.min(daysInMonth, endGridIdx - leadingBlanks + 1);
      const dateFrom = CalendarDate.fromParts(period.year, period.month, firstDay).toISODate();
      const dateTo = CalendarDate.fromParts(period.year, period.month, lastDay).toISODate();

      runningTotal = runningTotal.plus(bucket.total);

      return {
        week,
        dateFrom,
        dateTo,
        totalAmount: toNumber(bucket.total),
        cumulativeAmount: toNumber(runningTotal),
        expenseCount: bucket.count,
        spendingByCategory: toCategorySpendingList(bucket.byCategory),
      };
    });
  }

  getTopExpenses(limit: number, category?: KakeiboCategory): VariableExpenseEntity[] {
    const normalizedLimit = Math.max(0, Math.floor(limit));
    if (normalizedLimit === 0) return [];

    return this.filterExpensesByCategory(category)
      .sort((a, b) => {
        const amtDiff = toDecimal(b.amount).comparedTo(toDecimal(a.amount));
        if (amtDiff !== 0) return amtDiff;
        const dateDiff = b.date.compareTo(a.date);
        if (dateDiff !== 0) return dateDiff;
        return (b.id ?? "").localeCompare(a.id ?? "");
      })
      .slice(0, normalizedLimit);
  }

  getRecentExpenses(limit: number, category?: KakeiboCategory): VariableExpenseEntity[] {
    const normalizedLimit = Math.max(0, Math.floor(limit));
    if (normalizedLimit === 0) return [];

    return this.filterExpensesByCategory(category)
      .sort((a, b) => {
        const dateDiff = b.date.compareTo(a.date);
        if (dateDiff !== 0) return dateDiff;
        const createdDiff = (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0);
        if (createdDiff !== 0) return createdDiff;
        return (b.id ?? "").localeCompare(a.id ?? "");
      })
      .slice(0, normalizedLimit);
  }

  getPlanSummary(): PlanSummaryMetrics {
    const targetSavingsDec = this.persistedMonthlyPlan.targetSavings;
    const totalBudgetDec = this.getTotalBudgetAllocatedDecimal();
    const totalVariableDec = this.getTotalVariableExpensesDecimal();

    const totalExpensesDec = this.getTotalFixedExpensesDecimal().plus(totalVariableDec);
    const actualSavingsDec = this.getActualSavingsAmountDecimal();
    const remainingBudgetDec = totalBudgetDec.minus(totalVariableDec);
    const allocationDifferenceDec = this.getUnallocatedAmountDecimal().negated();

    const savingsProgressPercent = targetSavingsDec.gt(0)
      ? calculatePercent(actualSavingsDec.gt(0) ? actualSavingsDec : ZERO_DECIMAL, targetSavingsDec)
      : 0;

    return {
      totalIncome: this.getTotalIncome(),
      totalFixedExpenses: this.getTotalFixedExpenses(),
      savingsGoal: this.getSavingGoals(),
      availableForVariables: this.getSpendableAmount(),
      totalAllocatedBudget: this.getTotalBudgetAllocated(),
      totalVariableExpenses: toNumber(totalVariableDec),
      totalExpenses: toNumber(totalExpensesDec),
      actualSavings: this.getActualSavingsAmount(),
      savingsProgressPercent,
      remainingBudget: toNumber(remainingBudgetDec),
      allocationDifference: toNumber(allocationDifferenceDec),
      allocationExceedsAvailable: allocationDifferenceDec.gt(0),
      overallUtilizationPercent: calculatePercent(totalVariableDec, totalBudgetDec),
    };
  }

  getSummary(): PlanSummaryResult {
    const breakdownEntries = this.getCategoryBreakdown();
    const categoryBreakdown: CategoryBreakdownItem[] = breakdownEntries.map((entry) => ({
      category: entry.category,
      categoryName: KAKEIBO_CATEGORY_LABELS[entry.category],
      allocatedAmount: entry.budgetAllocated,
      actualSpent: entry.spentAmount,
      remainingBudget: entry.remainingAmount,
      utilizationPercent: calculatePercent(entry.spentAmount, entry.budgetAllocated, 1),
      isOverBudget: entry.spentAmount > entry.budgetAllocated,
      hasZeroAllocation: entry.budgetAllocated <= 0,
    }));

    return {
      ...this.getPlanSummary(),
      categoryBreakdown,
    };
  }

  private getTotalIncomeDecimal(): Decimal {
    return sumDecimals(
      (this.persistedMonthlyPlan.incomes ?? []).map((income) => income.amount)
    );
  }

  private getTotalFixedExpensesDecimal(): Decimal {
    return sumDecimals(
      (this.persistedMonthlyPlan.fixedExpenses ?? []).map(
        (fixedExpense) => fixedExpense.amount
      )
    );
  }

  private getSpendableAmountDecimal(): Decimal {
    return this.getTotalIncomeDecimal()
      .minus(this.getTotalFixedExpensesDecimal())
      .minus(this.persistedMonthlyPlan.targetSavings);
  }

  private getTotalVariableExpensesDecimal(): Decimal {
    return sumDecimals(this.expenses.map((e) => e.amount));
  }

  private getActualSavingsAmountDecimal(): Decimal {
    return this.getTotalIncomeDecimal()
      .minus(this.getTotalFixedExpensesDecimal())
      .minus(this.getTotalVariableExpensesDecimal());
  }

  private getBudgetFor(category: KakeiboCategory): Decimal {
    return this.persistedMonthlyPlan.budgets[category];
  }

  private getTotalBudgetAllocatedDecimal(): Decimal {
    return sumDecimals(
      KAKEIBO_CATEGORIES.map((category) => this.getBudgetFor(category))
    );
  }

  private getUnallocatedAmountDecimal(): Decimal {
    return this.getSpendableAmountDecimal().minus(
      this.getTotalBudgetAllocatedDecimal()
    );
  }

  private filterExpensesByCategory(category?: KakeiboCategory): VariableExpenseEntity[] {
    return category
      ? this.expenses.filter((exp) => exp.category === category)
      : [...this.expenses];
  }
}
