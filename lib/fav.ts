import { create } from 'zustand';

import { FavStore } from '../types/fav';

export const useFavStore = create<FavStore>((set, get) => ({
  favs: [],
  addFav: (entry) => {
    const exists = get().favs.find((item) => item.id === entry.id);

    if (!exists) {
      set((state) => ({ favs: [...state.favs, entry] }));
      return;
    }
  },
  removeFav: (entryId) => {
    set((state) => ({
      favs: state.favs.filter((item) => item.id !== entryId),
    }));
  },
  updateFav: (entry) => {
    const exists = get().favs.find((item) => item.id === entry.id);

    if (exists) {
      set((state) => ({
        favs: state.favs.map((item) =>
          item.id === entry.id ? { ...item, ...entry } : item,
        ),
      }));
    } else {
      set((state) => ({ favs: [...state.favs, entry] }));
    }
  },
}));
