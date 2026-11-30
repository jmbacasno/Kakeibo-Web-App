import { create } from 'zustand';
import { ExpenseFilters } from '../features/expenses/expenseService';

export type ExpenseGroupBy = 'day' | 'week' | 'category' | 'none';

const DEFAULT_FILTERS: ExpenseFilters = {
  category: '',
  startDate: '',
  endDate: '',
  search: '',
  sortBy: 'date',
  sortOrder: 'desc',
};

const DEFAULT_GROUP_BY: ExpenseGroupBy = 'day';

interface ExpenseFiltersState {
  filters: ExpenseFilters;
  groupBy: ExpenseGroupBy;
  setExpenseFilters: (patch: Partial<ExpenseFilters>) => void;
  setGroupBy: (groupBy: ExpenseGroupBy) => void;
  resetExpenseFilters: () => void;
}

export const useExpenseFiltersStore = create<ExpenseFiltersState>((set) => ({
  filters: DEFAULT_FILTERS,
  groupBy: DEFAULT_GROUP_BY,
  setExpenseFilters: (patch) =>
    set((state) => ({
      filters: { ...state.filters, ...patch },
    })),
  setGroupBy: (groupBy) => set({ groupBy }),
  resetExpenseFilters: () =>
    set({ filters: DEFAULT_FILTERS, groupBy: DEFAULT_GROUP_BY }),
}));
