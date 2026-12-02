import { create } from 'zustand';

export type SettingsModalTab = 'account' | 'preferences';

interface SettingsModalState {
  isOpen: boolean;
  activeTab: SettingsModalTab;
  open: (tab?: SettingsModalTab) => void;
  close: () => void;
  setTab: (tab: SettingsModalTab) => void;
}

export const useSettingsModalStore = create<SettingsModalState>((set) => ({
  isOpen: false,
  activeTab: 'account',
  open: (tab = 'account') => set({ isOpen: true, activeTab: tab }),
  close: () => set({ isOpen: false }),
  setTab: (tab) => set({ activeTab: tab }),
}));
