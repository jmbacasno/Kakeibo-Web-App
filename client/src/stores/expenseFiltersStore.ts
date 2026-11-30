import { create } from 'zustand';
import { ExpenseFilters } from '../features/expenses/expenseService';

const DEFAULT_FILTERS: ExpenseFilters = {
  category: '',
  startDate: '',
  endDate: '',
  search: '',
  sortBy: 'date',
  sortOrder: 'desc',
  page: 1,
  limit: 25,
};

interface ExpenseFiltersState {
  filters: ExpenseFilters;
  setExpenseFilters: (patch: Partial<ExpenseFilters>) => void;
  resetExpenseFilters: () => void;
}

export const useExpenseFiltersStore = create<ExpenseFiltersState>((set) => ({
  filters: DEFAULT_FILTERS,
  setExpenseFilters: (patch) =>
    set((state) => ({
      filters: { ...state.filters, ...patch },
    })),
  resetExpenseFilters: () => set({ filters: DEFAULT_FILTERS }),
}));
