import { useMutation, useQueries, useQuery } from '@tanstack/react-query';
import { queryClient } from '../../app/queryClient';
import { PlanSummary } from '../../types/models';
import { dashboardKeys } from '../dashboard/dashboardQueries';
import {
  CreatePlanPayload,
  FetchCurrentPlanParams,
  PlanFixedExpenseInput,
  PlanIncomeInput,
  planService,
  UpdatePlanPayload,
} from './planService';

export type {
  CreatePlanPayload,
  FetchCurrentPlanParams,
  PlanFixedExpenseInput,
  PlanIncomeInput,
  UpdatePlanPayload,
};

export const planKeys = {
  all: ['monthlyPlans'] as const,
  list: () => [...planKeys.all, 'list'] as const,
  current: (month: number, year: number) => [...planKeys.all, 'current', year, month] as const,
  summary: (planId: string) => [...planKeys.all, 'summary', planId] as const,
};

export function usePlansQuery(enabled = true) {
  return useQuery({
    queryKey: planKeys.list(),
    queryFn: planService.fetchAll,
    enabled,
  });
}

export function useCurrentPlanQuery(month: number, year: number, enabled = true) {
  return useQuery({
    queryKey: planKeys.current(month, year),
    queryFn: () => planService.fetchCurrent({ month, year }),
    enabled,
  });
}

export function usePlanSummaryQuery(planId: string | null | undefined) {
  return useQuery({
    queryKey: planKeys.summary(planId ?? ''),
    queryFn: () => planService.fetchSummary(planId as string),
    enabled: Boolean(planId),
  });
}

export function usePlanSummariesQueries(planIds: string[]) {
  const results = useQueries({
    queries: planIds.map((planId) => ({
      queryKey: planKeys.summary(planId),
      queryFn: () => planService.fetchSummary(planId),
      enabled: Boolean(planId),
    })),
  });

  const summariesByPlanId: Record<string, PlanSummary> = {};
  planIds.forEach((planId, idx) => {
    const data = results[idx]?.data;
    if (data) {
      summariesByPlanId[planId] = data;
    }
  });

  const isLoading = results.some((r) => r.isPending);

  return { summariesByPlanId, isLoading, results };
}

export function useCreatePlanMutation() {
  return useMutation({
    mutationFn: (payload: CreatePlanPayload) => planService.create(payload),
    onSuccess: async (plan) => {
      queryClient.setQueryData(planKeys.current(plan.month, plan.year), plan);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: planKeys.all }),
        queryClient.invalidateQueries({ queryKey: dashboardKeys.all }),
      ]);
    },
  });
}

export function useUpdatePlanMutation() {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdatePlanPayload }) =>
      planService.update(id, data),
    onSuccess: async (plan) => {
      queryClient.setQueryData(planKeys.current(plan.month, plan.year), plan);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: planKeys.all }),
        queryClient.invalidateQueries({ queryKey: dashboardKeys.all }),
      ]);
    },
  });
}
