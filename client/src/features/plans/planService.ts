import api from '../../services/api';
import { ApiSuccessResponse, MonthlyPlan, PlanSummary } from '../../types/models';

export interface PlanIncomeInput {
  id?: string;
  source: string;
  amount: number;
}

export interface PlanFixedExpenseInput {
  id?: string;
  title: string;
  amount: number;
}

export interface CreatePlanPayload {
  month: number;
  year: number;
  savingsGoal: number;
  needsBudget: number;
  wantsBudget: number;
  cultureBudget: number;
  unexpectedBudget: number;
  incomes?: PlanIncomeInput[];
  fixedExpenses?: PlanFixedExpenseInput[];
}

export interface UpdatePlanPayload {
  savingsGoal?: number;
  needsBudget?: number;
  wantsBudget?: number;
  cultureBudget?: number;
  unexpectedBudget?: number;
  incomes?: PlanIncomeInput[];
  fixedExpenses?: PlanFixedExpenseInput[];
}

export interface FetchCurrentPlanParams {
  month: number;
  year: number;
}

export async function fetchAll(): Promise<MonthlyPlan[]> {
  const res = await api.get<ApiSuccessResponse<{ plans: MonthlyPlan[] }>>('/monthly-plans');
  return res.data.data.plans;
}

export async function fetchById(id: string): Promise<MonthlyPlan> {
  const res = await api.get<ApiSuccessResponse<{ plan: MonthlyPlan }>>(`/monthly-plans/${id}`);
  return res.data.data.plan;
}

export async function fetchCurrent({
  month,
  year,
}: FetchCurrentPlanParams): Promise<MonthlyPlan | null> {
  const res = await api.get<ApiSuccessResponse<{ plan: MonthlyPlan | null }>>('/monthly-plans/current', {
    params: { month, year },
  });
  return res.data.data.plan;
}

export async function create(payload: CreatePlanPayload): Promise<MonthlyPlan> {
  const res = await api.post<ApiSuccessResponse<{ plan: MonthlyPlan }>>('/monthly-plans', payload);
  return res.data.data.plan;
}

export async function update(id: string, data: UpdatePlanPayload): Promise<MonthlyPlan> {
  const res = await api.put<ApiSuccessResponse<{ plan: MonthlyPlan }>>(`/monthly-plans/${id}`, data);
  return res.data.data.plan;
}

export async function fetchSummary(id: string): Promise<PlanSummary> {
  const res = await api.get<ApiSuccessResponse<{ summary: PlanSummary }>>(`/monthly-plans/${id}/summary`);
  return res.data.data.summary;
}

export const planService = {
  fetchAll,
  fetchById,
  fetchCurrent,
  fetchSummary,
  create,
  update,
};

export default planService;
