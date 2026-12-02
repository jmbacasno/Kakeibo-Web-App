export type KakeiboCategory = 'NEEDS' | 'WANTS' | 'CULTURE' | 'UNEXPECTED';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  lastLoginAt: string | null;
  loginCount: number;
  failLoginCount: number;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface Income {
  id: string;
  monthlyPlanId: string;
  source: string;
  amount: number;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface FixedExpense {
  id: string;
  monthlyPlanId: string;
  title: string;
  amount: number;
  createdAt: string | null;
  updatedAt: string | null;
}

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

export interface PlanSummary {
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
  categoryBreakdown: CategoryBreakdownItem[];
}

export interface MonthlyPlan {
  id: string;
  userId: string;
  month: number;
  year: number;
  savingsGoal: number;
  needsBudget: number;
  wantsBudget: number;
  cultureBudget: number;
  unexpectedBudget: number;
  createdAt: string | null;
  updatedAt: string | null;
  incomes: Income[];
  fixedExpenses: FixedExpense[];
}

export interface Expense {
  id: string;
  monthlyPlanId: string;
  category: KakeiboCategory;
  categoryLabel: string;
  amount: number;
  title: string;
  notes: string | null;
  date: string;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ExpenseSummary {
  totalAmount: number;
  byCategory: Record<KakeiboCategory, number>;
}

export type ReflectionStatus = 'DRAFT' | 'COMPLETED';

export interface MonthlyReflection {
  id: string;
  monthlyPlanId: string;
  status: ReflectionStatus;
  completedAt: string | null;
  incomeNote: string | null;
  savingsNote: string | null;
  spendingNote: string | null;
  improvementNote: string | null;
  totalIncome: number | null;
  totalFixedExpenses: number | null;
  needsSpent: number | null;
  wantsSpent: number | null;
  cultureSpent: number | null;
  unexpectedSpent: number | null;
  actualSavings: number | null;
  createdAt: string | null;
  updatedAt: string | null;
  month: number | null;
  year: number | null;
}

export interface AvailableMonthItem {
  id: string;
  month: number;
  year: number;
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

export interface CategoryBreakdownEntry {
  category: KakeiboCategory;
  budgetAllocated: number;
  spentAmount: number;
  remainingAmount: number;
  spentRatio: number;
}

export type DashboardIncludeOption =
  | 'plan'
  | 'planSummary'
  | 'categoryBreakdown'
  | 'dailySpending'
  | 'weeklySpending'
  | 'topVariableExpenses'
  | 'recentVariableExpenses'
  | 'reflection'
  | 'previousMonthReflection'
  | 'previousMonthPlanSummary'
  | 'availableMonths';

export type DashboardPlanSummary = Omit<PlanSummary, 'categoryBreakdown'>;

export interface DashboardData {
  month: number;
  year: number;
  hasPlan: boolean;
  plan?: MonthlyPlan | null;
  planSummary?: DashboardPlanSummary | null;
  categoryBreakdown?: CategoryBreakdownEntry[];
  dailySpending?: DailySpendingItem[];
  weeklySpending?: WeeklySpendingItem[];
  topVariableExpenses?: Expense[];
  recentVariableExpenses?: Expense[];
  reflection?: MonthlyReflection | null;
  previousMonthReflection?: MonthlyReflection | null;
  previousMonthPlanSummary?: DashboardPlanSummary | null;
  availableMonths?: AvailableMonthItem[];
}

export type SupportedCurrency = 'USD' | 'JPY' | 'EUR' | 'GBP' | 'PHP' | 'CAD' | 'AUD' | 'SGD';
export type SupportedLanguage = 'en' | 'ja' | 'fil' | 'ceb';
export type SupportedTheme = 'system' | 'light' | 'dark';
export type SupportedDateFormat =
  | 'MMM D, YYYY'
  | 'YYYY-MM-DD'
  | 'MM/DD/YYYY'
  | 'DD/MM/YYYY'
  | 'YYYY年M月D日';
export type FirstDayOfWeek = 0 | 1 | 6;

export interface UserSettings {
  id: string;
  userId: string;
  currency: SupportedCurrency;
  language: SupportedLanguage;
  theme: SupportedTheme;
  dateFormat: SupportedDateFormat;
  firstDayOfWeek: FirstDayOfWeek;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface UpdateUserSettingsPayload {
  currency?: SupportedCurrency;
  language?: SupportedLanguage;
  theme?: SupportedTheme;
  dateFormat?: SupportedDateFormat;
  firstDayOfWeek?: FirstDayOfWeek;
}

export interface ApiSuccessResponse<T> {
  success: boolean;
  data: T;
}
