import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { getErrorMessage } from '../../services/api';
import { MonthlyPlan, PlanSummary } from '../../types/models';
import { forceLogout, logoutUser } from '../auth/authSlice';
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

export const fetchPlans = createAsyncThunk<MonthlyPlan[], void, { rejectValue: string }>(
  'plans/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      return await planService.fetchAll();
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  }
);

export const fetchCurrentPlan = createAsyncThunk<
  MonthlyPlan | null,
  FetchCurrentPlanParams,
  { rejectValue: string }
>('plans/fetchCurrent', async (params, { rejectWithValue }) => {
  try {
    return await planService.fetchCurrent(params);
  } catch (err) {
    return rejectWithValue(getErrorMessage(err));
  }
});

export const fetchPreviousPlan = createAsyncThunk<
  MonthlyPlan | null,
  FetchCurrentPlanParams,
  { rejectValue: string }
>('plans/fetchPrevious', async (params, { rejectWithValue }) => {
  try {
    return await planService.fetchCurrent(params);
  } catch (err) {
    return rejectWithValue(getErrorMessage(err));
  }
});

export const createPlan = createAsyncThunk<MonthlyPlan, CreatePlanPayload, { rejectValue: string }>(
  'plans/create',
  async (payload, { rejectWithValue }) => {
    try {
      return await planService.create(payload);
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  }
);

export const updatePlan = createAsyncThunk<
  MonthlyPlan,
  { id: number; data: UpdatePlanPayload },
  { rejectValue: string }
>('plans/update', async ({ id, data }, { rejectWithValue }) => {
  try {
    return await planService.update(id, data);
  } catch (err) {
    return rejectWithValue(getErrorMessage(err));
  }
});

export const fetchPlanSummary = createAsyncThunk<
  { planId: number; summary: PlanSummary },
  number,
  { rejectValue: string }
>('plans/fetchSummary', async (planId, { rejectWithValue }) => {
  try {
    const summary = await planService.fetchSummary(planId);
    return { planId, summary };
  } catch (err) {
    return rejectWithValue(getErrorMessage(err));
  }
});

export const fetchAllPlanSummaries = createAsyncThunk<
  Record<number, PlanSummary>,
  number[],
  { rejectValue: string }
>('plans/fetchAllSummaries', async (planIds, { rejectWithValue }) => {
  try {
    const entries = await Promise.all(
      planIds.map(async (planId) => [planId, await planService.fetchSummary(planId)] as const)
    );
    return Object.fromEntries(entries);
  } catch (err) {
    return rejectWithValue(getErrorMessage(err));
  }
});

interface PlanState {
  selectedMonth: number;
  selectedYear: number;
  plans: MonthlyPlan[];
  currentPlan: MonthlyPlan | null;
  previousPlan: MonthlyPlan | null;
  summariesByPlanId: Record<number, PlanSummary>;
  loading: boolean;
  previousPlanLoading: boolean;
  summaryLoading: boolean;
  allSummariesLoading: boolean;
  saving: boolean;
  error: string | null;
}

const now = new Date();

const initialState: PlanState = {
  selectedMonth: now.getMonth() + 1,
  selectedYear: now.getFullYear(),
  plans: [],
  currentPlan: null,
  previousPlan: null,
  summariesByPlanId: {},
  loading: false,
  previousPlanLoading: false,
  summaryLoading: false,
  allSummariesLoading: false,
  saving: false,
  error: null,
};

function syncUpdatedPlan(state: PlanState, plan: MonthlyPlan) {
  if (state.currentPlan?.id === plan.id) {
    state.currentPlan = plan;
  }
  const idx = state.plans.findIndex((p) => p.id === plan.id);
  if (idx >= 0) {
    state.plans[idx] = plan;
  }
}

const planSlice = createSlice({
  name: 'plans',
  initialState,
  reducers: {
    setSelectedPeriod(state, action: PayloadAction<{ month: number; year: number }>) {
      state.selectedMonth = action.payload.month;
      state.selectedYear = action.payload.year;
    },
    clearPlanError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPlans.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPlans.fulfilled, (state, action) => {
        state.loading = false;
        state.plans = action.payload;
      })
      .addCase(fetchPlans.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to load plans.';
      })
      .addCase(fetchCurrentPlan.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCurrentPlan.fulfilled, (state, action) => {
        state.loading = false;
        state.currentPlan = action.payload;
      })
      .addCase(fetchCurrentPlan.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to load current plan.';
      })
      .addCase(fetchPreviousPlan.pending, (state) => {
        state.previousPlanLoading = true;
      })
      .addCase(fetchPreviousPlan.fulfilled, (state, action) => {
        state.previousPlanLoading = false;
        state.previousPlan = action.payload;
      })
      .addCase(fetchPreviousPlan.rejected, (state) => {
        state.previousPlanLoading = false;
        state.previousPlan = null;
      })
      .addCase(createPlan.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(createPlan.fulfilled, (state, action) => {
        state.saving = false;
        state.currentPlan = action.payload;
        const idx = state.plans.findIndex((p) => p.id === action.payload.id);
        if (idx >= 0) {
          state.plans[idx] = action.payload;
        } else {
          state.plans.unshift(action.payload);
        }
      })
      .addCase(createPlan.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload ?? 'Failed to create plan.';
      })
      .addCase(updatePlan.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(updatePlan.fulfilled, (state, action) => {
        state.saving = false;
        syncUpdatedPlan(state, action.payload);
      })
      .addCase(updatePlan.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload ?? 'Failed to update plan.';
      })
      .addCase(fetchPlanSummary.pending, (state) => {
        state.summaryLoading = true;
      })
      .addCase(fetchPlanSummary.fulfilled, (state, action) => {
        state.summaryLoading = false;
        state.summariesByPlanId[action.payload.planId] = action.payload.summary;
      })
      .addCase(fetchPlanSummary.rejected, (state) => {
        state.summaryLoading = false;
      })
      .addCase(fetchAllPlanSummaries.pending, (state) => {
        state.allSummariesLoading = true;
      })
      .addCase(fetchAllPlanSummaries.fulfilled, (state, action) => {
        state.allSummariesLoading = false;
        Object.assign(state.summariesByPlanId, action.payload);
      })
      .addCase(fetchAllPlanSummaries.rejected, (state) => {
        state.allSummariesLoading = false;
      })
      .addCase(logoutUser.fulfilled, () => initialState)
      .addCase(forceLogout, () => initialState);
  },
});

export const { setSelectedPeriod, clearPlanError } = planSlice.actions;
export default planSlice.reducer;
