import { create } from 'zustand';

interface PeriodState {
  selectedMonth: number;
  selectedYear: number;
  setSelectedPeriod: (period: { month: number; year: number }) => void;
  resetPeriod: () => void;
}

function getCurrentPeriod(): { selectedMonth: number; selectedYear: number } {
  const now = new Date();
  return {
    selectedMonth: now.getMonth() + 1,
    selectedYear: now.getFullYear(),
  };
}

export const usePeriodStore = create<PeriodState>((set) => ({
  ...getCurrentPeriod(),
  setSelectedPeriod: ({ month, year }) => set({ selectedMonth: month, selectedYear: year }),
  resetPeriod: () => set(getCurrentPeriod()),
}));
