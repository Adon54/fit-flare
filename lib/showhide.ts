import { create } from 'zustand';

type ShowHideStore = {
  showCart: boolean;
  showFav: boolean;
  showNotify: boolean;
  notice: boolean;
  toggleCart: () => void;
  toggleFav: () => void;
  toggleNotify: () => void;
  viewNotice: (force: boolean) => void;
};

export const useShowHideStore = create<ShowHideStore>((set) => ({
  showCart: false,
  showFav: false,
  showNotify: false,
  notice: false,
  toggleCart: () =>
    set((state) => ({ showCart: !state.showCart, showFav: false })),
  toggleFav: () =>
    set((state) => ({ showFav: !state.showFav, showCart: false })),
  toggleNotify: () => set((state) => ({ showNotify: !state.showNotify })),
  viewNotice: (force) => set((state) => ({ notice: force || !state.notice })),
}));
