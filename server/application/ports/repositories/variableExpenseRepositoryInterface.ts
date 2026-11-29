import { VariableExpenseEntity } from "../../../domain/entities/variableExpense/index.js";
import { CalendarDate } from "../../../domain/valueObjects/calendarDate.js";
import { Decimal } from "../../../domain/valueObjects/decimal.js";
import { KakeiboCategory } from "../../../domain/valueObjects/kakeiboCategory.js";

export interface VariableExpenseFilterParams {
  planId?: string;
  category?: KakeiboCategory;
  startDate?: CalendarDate;
  endDate?: CalendarDate;
  search?: string;
  sortBy: "date" | "title" | "amount";
  sortOrder: "asc" | "desc";
  page: number;
  limit: number;
}

export interface VariableExpenseSummary {
  totalAmount: number;
  byCategory: Record<KakeiboCategory, number>;
}

export interface PaginatedVariableExpensesResult {
  variableExpenses: VariableExpenseEntity[];
  total: number;
  summary: VariableExpenseSummary;
}

export interface VariableExpenseRepositoryInterface {
  findAllByPlanIdAndUserId(planId: string, userId: string): Promise<VariableExpenseEntity[]>;
  findManyByUserId(
    userId: string,
    filters: VariableExpenseFilterParams
  ): Promise<PaginatedVariableExpensesResult>;
  findByIdAndUserId(id: string, userId: string): Promise<VariableExpenseEntity | null>;
  create(data: {
    monthlyPlanId: string;
    title: string;
    amount: Decimal;
    category: KakeiboCategory;
    date: CalendarDate;
    notes: string | null;
  }): Promise<VariableExpenseEntity>;
  update(
    id: string,
    data: {
      monthlyPlanId?: string;
      title?: string;
      amount?: Decimal;
      category?: KakeiboCategory;
      date?: CalendarDate;
      notes?: string | null;
    }
  ): Promise<VariableExpenseEntity>;
  delete(id: string): Promise<void>;
}
