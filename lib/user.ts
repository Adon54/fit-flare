import { create } from 'zustand';

import { UserStore } from '../types/user';

import { doc, updateDoc, arrayRemove, arrayUnion } from 'firebase/firestore';

import { db } from '../services/firebaseClient';

export const useUserStore = create<UserStore>((set) => ({
  user: null,
  modFav: false,
  favs: [],
  isFav: false,
  upFav: false,

  setUser: (user) => set({ user }),

  updatePhoto: (photo) =>
    set((state) => ({ user: { ...state.user, photoUrl: photo } })),

  updateName: (name) =>
    set((state) => ({ user: { ...state.user, username: name } })),

  setFavs: (fetched) =>
    set((state) => ({
      ...state,
      favs: fetched,
      modFav: true,
    })),

  detectFav: (pId) =>
    set((state) => {
      const favExists = state.favs.includes(pId);
      return { ...state, isFav: favExists };
    }),

  updateFav: async (pId, exists: boolean = false) => {
    let updatedFavs: string[] = [];
    let change: string | boolean = true;

    const { favs, user } = useUserStore.getState();

    if (exists) {
      updatedFavs = favs.filter((fId) => fId !== pId);
      change = pId;

      await updateDoc(doc(db, 'users', user.uid), {
        favourites: arrayRemove(pId),
      });
    } else {
      updatedFavs = [...favs, pId];

      await updateDoc(doc(db, 'users', user.uid), {
        favourites: arrayUnion(pId),
      });
    }

    set({ favs: updatedFavs, upFav: change, isFav: !exists });
  },
}));
