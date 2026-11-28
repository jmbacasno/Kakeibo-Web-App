import api from '../../services/api';
import { ApiSuccessResponse, DashboardData, DashboardIncludeOption } from '../../types/models';

export interface FetchDashboardParams {
  month: number;
  year: number;
  include?: DashboardIncludeOption[];
}

export async function fetchDashboard({
  month,
  year,
  include,
}: FetchDashboardParams): Promise<DashboardData> {
  const params: { month: number; year: number; include?: string } = { month, year };
  if (include && include.length > 0) {
    params.include = include.join(',');
  }
  const res = await api.get<ApiSuccessResponse<DashboardData>>('/dashboard', {
    params,
  });
  return res.data.data;
}

export const dashboardService = {
  fetchDashboard,
  fetchSummary: fetchDashboard,
};

export default dashboardService;
