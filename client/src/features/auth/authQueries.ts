import { useMutation, useQuery } from '@tanstack/react-query';
import { queryClient } from '../../app/queryClient';
import { useExpenseFiltersStore } from '../../stores/expenseFiltersStore';
import { usePeriodStore } from '../../stores/periodStore';
import { usePreferencesStore } from '../../stores/preferencesStore';
import {
  authService,
  AuthSessionResponse,
  ChangePasswordPayload,
  LoginPayload,
  RegisterPayload,
  UpdateAccountPayload,
} from './authService';

export type {
  AuthSessionResponse,
  ChangePasswordPayload,
  LoginPayload,
  RegisterPayload,
  UpdateAccountPayload,
};

export const authKeys = {
  all: ['auth'] as const,
  me: () => [...authKeys.all, 'me'] as const,
};

export function useCurrentUserQuery() {
  return useQuery({
    queryKey: authKeys.me(),
    queryFn: authService.fetchMe,
    retry: false,
    staleTime: Infinity,
  });
}

export function useAuth() {
  const query = useCurrentUserQuery();
  const user = query.data?.user ?? null;

  return {
    user,
    isAuthenticated: Boolean(user),
    initialized: query.isFetched || query.isError || query.data !== undefined,
    loading: query.isPending,
  };
}

export function forceLogout(): void {
  authService.clearInMemoryToken();
  queryClient.setQueryData(authKeys.me(), { user: null });
  queryClient.removeQueries({
    predicate: (query) => query.queryKey[0] !== 'auth',
  });
  usePreferencesStore.getState().resetPreferences();
  usePeriodStore.getState().resetPeriod();
  useExpenseFiltersStore.getState().resetExpenseFilters();
}

export function useLoginMutation() {
  return useMutation({
    mutationFn: (payload: LoginPayload) => authService.login(payload),
    onSuccess: (data) => {
      queryClient.setQueryData(authKeys.me(), { user: data.user });
    },
  });
}

export function useRegisterMutation() {
  return useMutation({
    mutationFn: (payload: RegisterPayload) => authService.register(payload),
    onSuccess: (data) => {
      queryClient.setQueryData(authKeys.me(), { user: data.user });
    },
  });
}

export function useUpdateAccountMutation() {
  return useMutation({
    mutationFn: (payload: UpdateAccountPayload) => authService.updateAccount(payload),
    onSuccess: (data) => {
      queryClient.setQueryData(authKeys.me(), { user: data.user });
    },
  });
}

export function useChangePasswordMutation() {
  return useMutation({
    mutationFn: (payload: ChangePasswordPayload) => authService.changePassword(payload),
  });
}

export function useLogoutMutation() {
  return useMutation({
    mutationFn: () => authService.logout(),
    onSettled: () => {
      forceLogout();
    },
  });
}

export function useDeleteAccountMutation() {
  return useMutation({
    mutationFn: () => authService.deleteAccount(),
    onSuccess: () => {
      forceLogout();
    },
  });
}
