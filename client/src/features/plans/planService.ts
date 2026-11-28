import api from '../../services/api';
import { ApiSuccessResponse, MonthlyPlan, PlanSummary } from '../../types/models';

export interface PlanIncomeInput {
  id?: number;
  source: string;
  amount: number;
}

export interface PlanFixedExpenseInput {
  id?: number;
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
  const res = await api.get<ApiSuccessResponse<{ plans: MonthlyPlan[] }>>('/plans');
  return res.data.data.plans;
}

export async function fetchById(id: number): Promise<MonthlyPlan> {
  const res = await api.get<ApiSuccessResponse<{ plan: MonthlyPlan }>>(`/plans/${id}`);
  return res.data.data.plan;
}

export async function fetchCurrent({
  month,
  year,
}: FetchCurrentPlanParams): Promise<MonthlyPlan | null> {
  const res = await api.get<ApiSuccessResponse<{ plan: MonthlyPlan | null }>>('/plans/current', {
    params: { month, year },
  });
  return res.data.data.plan;
}

export async function create(payload: CreatePlanPayload): Promise<MonthlyPlan> {
  const res = await api.post<ApiSuccessResponse<{ plan: MonthlyPlan }>>('/plans', payload);
  return res.data.data.plan;
}

export async function update(id: number, data: UpdatePlanPayload): Promise<MonthlyPlan> {
  const res = await api.put<ApiSuccessResponse<{ plan: MonthlyPlan }>>(`/plans/${id}`, data);
  return res.data.data.plan;
}

export async function fetchSummary(id: number): Promise<PlanSummary> {
  const res = await api.get<ApiSuccessResponse<{ summary: PlanSummary }>>(`/plans/${id}/summary`);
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
