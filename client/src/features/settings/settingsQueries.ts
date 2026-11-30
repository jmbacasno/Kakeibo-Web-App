import { useMutation, useQuery } from '@tanstack/react-query';
import { queryClient } from '../../app/queryClient';
import { usePreferencesStore } from '../../stores/preferencesStore';
import { UpdateUserSettingsPayload } from '../../types/models';
import { settingsService } from './settingsService';

export const userSettingsKeys = {
  all: ['userSettings'] as const,
  detail: () => [...userSettingsKeys.all, 'detail'] as const,
};

export function useUserSettingsQuery(enabled = true) {
  return useQuery({
    queryKey: userSettingsKeys.detail(),
    queryFn: settingsService.getSettings,
    enabled,
  });
}

export function useUpdateUserSettingsMutation() {
  return useMutation({
    mutationFn: (payload: UpdateUserSettingsPayload) => settingsService.updateSettings(payload),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: userSettingsKeys.detail() });
    },
    onSuccess: (updatedSettings) => {
      queryClient.setQueryData(userSettingsKeys.detail(), updatedSettings);
      usePreferencesStore.getState().syncFromUserSettings(updatedSettings);
    },
  });
}
