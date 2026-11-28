import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { getErrorMessage } from '../../services/api';
import { Expense, ExpenseSummary, PaginationMeta } from '../../types/models';
import { forceLogout, logoutUser } from '../auth/authSlice';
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

export const fetchExpenses = createAsyncThunk<
  PaginatedExpensesResponse,
  FetchExpensesParams | undefined,
  { rejectValue: string }
>('expenses/fetchAll', async (params = {}, { rejectWithValue }) => {
  try {
    return await expenseService.fetchAll(params);
  } catch (err) {
    return rejectWithValue(getErrorMessage(err));
  }
});

export const createExpense = createAsyncThunk<
  Expense,
  ExpenseInputPayload,
  { rejectValue: string }
>('expenses/create', async (payload, { rejectWithValue }) => {
  try {
    return await expenseService.create(payload);
  } catch (err) {
    return rejectWithValue(getErrorMessage(err));
  }
});

export const updateExpense = createAsyncThunk<
  Expense,
  { id: number; data: Partial<ExpenseInputPayload> },
  { rejectValue: string }
>('expenses/update', async ({ id, data }, { rejectWithValue }) => {
  try {
    return await expenseService.update(id, data);
  } catch (err) {
    return rejectWithValue(getErrorMessage(err));
  }
});

export const deleteExpense = createAsyncThunk<number, number, { rejectValue: string }>(
  'expenses/delete',
  async (id, { rejectWithValue }) => {
    try {
      return await expenseService.remove(id);
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  }
);

interface ExpenseState {
  items: Expense[];
  pagination: PaginationMeta;
  summary: ExpenseSummary;
  filters: ExpenseFilters;
  loading: boolean;
  saving: boolean;
  error: string | null;
}

const initialState: ExpenseState = {
  items: [],
  pagination: {
    page: 1,
    limit: 25,
    total: 0,
    totalPages: 1,
  },
  summary: {
    totalAmount: 0,
    byCategory: {
      NEEDS: 0,
      WANTS: 0,
      CULTURE: 0,
      UNEXPECTED: 0,
    },
  },
  filters: {
    category: '',
    startDate: '',
    endDate: '',
    search: '',
    sortBy: 'date',
    sortOrder: 'desc',
    page: 1,
    limit: 25,
  },
  loading: false,
  saving: false,
  error: null,
};

const expenseSlice = createSlice({
  name: 'expenses',
  initialState,
  reducers: {
    setExpenseFilters(state, action: PayloadAction<Partial<ExpenseFilters>>) {
      state.filters = { ...state.filters, ...action.payload };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchExpenses.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchExpenses.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.expenses;
        state.pagination = action.payload.pagination;
        state.summary = action.payload.summary;
      })
      .addCase(fetchExpenses.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to load expenses.';
      })
      .addCase(createExpense.pending, (state) => {
        state.saving = true;
      })
      .addCase(createExpense.fulfilled, (state) => {
        state.saving = false;
      })
      .addCase(createExpense.rejected, (state) => {
        state.saving = false;
      })
      .addCase(updateExpense.pending, (state) => {
        state.saving = true;
      })
      .addCase(updateExpense.fulfilled, (state) => {
        state.saving = false;
      })
      .addCase(updateExpense.rejected, (state) => {
        state.saving = false;
      })
      .addCase(deleteExpense.fulfilled, (state, action) => {
        state.items = state.items.filter((e) => e.id !== action.payload);
      })
      .addCase(logoutUser.fulfilled, () => initialState)
      .addCase(forceLogout, () => initialState);
  },
});

export const { setExpenseFilters } = expenseSlice.actions;
export default expenseSlice.reducer;
