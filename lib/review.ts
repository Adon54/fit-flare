import { create } from 'zustand';
import { ReviewStore } from '../types/review';

export const useReviewStore = create<ReviewStore>((set) => ({
  rated: null,
  setRated: (stat) => (stat ? set({ rated: stat }) : set({ rated: null })),

  justRated: false,
  hasJustRated: (bool) => set({ justRated: bool }),

  showReviews: false,
  updateSR: (bool) => set({ showReviews: bool }),

  // Review uploader states
  stars: Array.from({ length: 5 }, () => 'regular'),
  selectRate: (rate) =>
    set((state) => ({
      stars: state.stars.map((_, i) => (i < rate ? 'solid' : 'regular')),
    })),
}));
