import { useQuery } from '@tanstack/react-query';
import { dashboardService, FetchDashboardParams } from './dashboardService';

export type { FetchDashboardParams };

export const dashboardKeys = {
  all: ['dashboard'] as const,
  byPeriod: (params: FetchDashboardParams) =>
    [
      ...dashboardKeys.all,
      params.year,
      params.month,
      params.include ? params.include.join(',') : 'all',
    ] as const,
};

export function useDashboardQuery(params: FetchDashboardParams, enabled = true) {
  return useQuery({
    queryKey: dashboardKeys.byPeriod(params),
    queryFn: () => dashboardService.fetchDashboard(params),
    enabled,
  });
}
