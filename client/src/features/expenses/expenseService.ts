import api from '../../services/api';
import {
  ApiSuccessResponse,
  Expense,
  ExpenseSummary,
  KakeiboCategory,
  PaginationMeta,
} from '../../types/models';

export interface ExpenseFilters {
  category: '' | KakeiboCategory;
  startDate: string;
  endDate: string;
  search: string;
  sortBy: 'date' | 'title' | 'amount';
  sortOrder: 'asc' | 'desc';
}

export interface FetchExpensesParams extends Partial<ExpenseFilters> {
  planId?: string;
  page?: number;
  limit?: number;
}

export interface ExpenseInputPayload {
  monthlyPlanId: string;
  category: KakeiboCategory;
  amount: number;
  title: string;
  notes?: string | null;
  date: string;
}

export interface PaginatedExpensesResponse {
  expenses: Expense[];
  pagination: PaginationMeta;
  summary: ExpenseSummary;
}

export async function fetchAll(
  params: FetchExpensesParams = {}
): Promise<PaginatedExpensesResponse> {
  const cleanParams: Record<string, string | number> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== '' && value !== null && value !== undefined) {
      cleanParams[key] = value;
    }
  }
  const res = await api.get<ApiSuccessResponse<PaginatedExpensesResponse>>('/variable-expenses', {
    params: cleanParams,
  });
  return res.data.data;
}

async function paginateAll(
  params: Omit<FetchExpensesParams, 'page' | 'limit'> = {}
): Promise<Expense[]> {
  const allExpenses: Expense[] = [];
  let page = 1;
  let totalPages = 1;

  while (page <= totalPages) {
    const res = await fetchAll({
      ...params,
      sortBy: params.sortBy ?? 'date',
      sortOrder: params.sortOrder ?? 'desc',
      page,
      limit: 500,
    });
    allExpenses.push(...res.expenses);
    totalPages = res.pagination.totalPages;
    page += 1;
  }

  return allExpenses;
}

export async function fetchAllByPlan(
  planId: string,
  options: {
    sortBy?: ExpenseFilters['sortBy'];
    sortOrder?: ExpenseFilters['sortOrder'];
  } = {}
): Promise<Expense[]> {
  return paginateAll({ planId, ...options });
}

export async function fetchAllForUser(
  options: {
    sortBy?: ExpenseFilters['sortBy'];
    sortOrder?: ExpenseFilters['sortOrder'];
  } = {}
): Promise<Expense[]> {
  return paginateAll(options);
}

export async function create(payload: ExpenseInputPayload): Promise<Expense> {
  const res = await api.post<ApiSuccessResponse<{ expense: Expense }>>('/variable-expenses', payload);
  return res.data.data.expense;
}

export async function update(
  id: string,
  data: Partial<ExpenseInputPayload>
): Promise<Expense> {
  const res = await api.put<ApiSuccessResponse<{ expense: Expense }>>(`/variable-expenses/${id}`, data);
  return res.data.data.expense;
}

export async function remove(id: string): Promise<string> {
  await api.delete(`/variable-expenses/${id}`);
  return id;
}

export const expenseService = {
  fetchAll,
  fetchAllByPlan,
  fetchAllForUser,
  create,
  update,
  remove,
};

export default expenseService;
