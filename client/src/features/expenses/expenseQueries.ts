import { useMutation, useQuery } from '@tanstack/react-query';
import { queryClient } from '../../app/queryClient';
import { dashboardKeys } from '../dashboard/dashboardQueries';
import { planKeys } from '../plans/planQueries';
import {
  ExpenseFilters,
  ExpenseInputPayload,
  expenseService,
  FetchExpensesParams,
  PaginatedExpensesResponse,
} from './expenseService';

export type {
  ExpenseFilters,
  ExpenseInputPayload,
  FetchExpensesParams,
  PaginatedExpensesResponse,
};

export const expenseKeys = {
  all: ['expenses'] as const,
  list: (params: FetchExpensesParams) => [...expenseKeys.all, 'list', params] as const,
  byPlan: (planId: string) => [...expenseKeys.all, 'plan', planId] as const,
};

export function useExpensesQuery(params: FetchExpensesParams, enabled = true) {
  return useQuery({
    queryKey: expenseKeys.list(params),
    queryFn: () => expenseService.fetchAll(params),
    enabled,
  });
}

export function usePlanExpensesQuery(planId?: string, enabled = true) {
  return useQuery({
    queryKey: expenseKeys.byPlan(planId ?? ''),
    queryFn: () => expenseService.fetchAllByPlan(planId!),
    enabled: enabled && Boolean(planId),
  });
}

async function invalidateExpenseRelatedQueries() {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: expenseKeys.all }),
    queryClient.invalidateQueries({ queryKey: planKeys.all }),
    queryClient.invalidateQueries({ queryKey: dashboardKeys.all }),
  ]);
}

export function useCreateExpenseMutation() {
  return useMutation({
    mutationFn: (payload: ExpenseInputPayload) => expenseService.create(payload),
    onSuccess: invalidateExpenseRelatedQueries,
  });
}

export function useUpdateExpenseMutation() {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<ExpenseInputPayload> }) =>
      expenseService.update(id, data),
    onSuccess: invalidateExpenseRelatedQueries,
  });
}

export function useDeleteExpenseMutation() {
  return useMutation({
    mutationFn: (id: string) => expenseService.remove(id),
    onSuccess: invalidateExpenseRelatedQueries,
  });
}
