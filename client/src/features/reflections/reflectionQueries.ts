import { useMutation, useQuery } from '@tanstack/react-query';
import { queryClient } from '../../app/queryClient';
import { dashboardKeys } from '../dashboard/dashboardQueries';
import { planKeys } from '../plans/planQueries';
import {
  CreateReflectionPayload,
  FetchReflectionsParams,
  reflectionService,
  UpdateReflectionPayload,
} from './reflectionService';

export type {
  CreateReflectionPayload,
  FetchReflectionsParams,
  UpdateReflectionPayload,
};

export const reflectionKeys = {
  all: ['reflections'] as const,
  list: (params: FetchReflectionsParams = {}) => [...reflectionKeys.all, 'list', params] as const,
};

export function useReflectionsQuery(params: FetchReflectionsParams = {}, enabled = true) {
  return useQuery({
    queryKey: reflectionKeys.list(params),
    queryFn: () => reflectionService.fetchAll(params),
    enabled,
  });
}

async function invalidateReflectionRelatedQueries() {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: reflectionKeys.all }),
    queryClient.invalidateQueries({ queryKey: planKeys.all }),
    queryClient.invalidateQueries({ queryKey: dashboardKeys.all }),
  ]);
}

export function useCreateReflectionMutation() {
  return useMutation({
    mutationFn: (payload: CreateReflectionPayload) => reflectionService.create(payload),
    onSuccess: invalidateReflectionRelatedQueries,
  });
}

export function useUpdateReflectionMutation() {
  return useMutation({
    mutationFn: (payload: UpdateReflectionPayload) => reflectionService.update(payload),
    onSuccess: invalidateReflectionRelatedQueries,
  });
}

export function useDeleteReflectionMutation() {
  return useMutation({
    mutationFn: (id: string) => reflectionService.remove(id),
    onSuccess: invalidateReflectionRelatedQueries,
  });
}
