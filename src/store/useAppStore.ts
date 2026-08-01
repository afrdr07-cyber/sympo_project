import { create } from 'zustand';

interface AppStoreState {
  darkMode: boolean;
  setDarkMode: (enabled: boolean) => void;
}

export const useAppStore = create<AppStoreState>((set) => ({
  darkMode: false,
  setDarkMode: (enabled) => set({ darkMode: enabled }),
}));
