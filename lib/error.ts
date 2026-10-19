// store/errorStore.ts
import { create } from 'zustand';

interface ErrorStore {
  error: string | null;
  showError: (message: string) => void;
  clearError: () => void;
}

export const useErrorStore = create<ErrorStore>((set) => ({
  error: null,

  showError: (message) => set({ error: message }),

  clearError: () => set({ error: null }),
}));
