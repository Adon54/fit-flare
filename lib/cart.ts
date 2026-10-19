import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { CartStore } from '../types/cart';

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (entry) => {
        const exists = get().items.find(
          (item) => item.vId === entry.vId && item.size === entry.size,
        );

        if (!exists) {
          set((state) => ({ items: [...state.items, entry] }));
          return;
        }

        exists.quantity += 1;
        set((state) => ({
          items: state.items.map((item) => item),
        }));
      },
      deleteItem: (entryVid, entrySize) => {
        set((state) => ({
          items: state.items.filter(
            (item) => item.vId !== entryVid || item.size !== entrySize,
          ),
        }));
      },
      updateQuantity: (entryVid, quantity) => {
        const exists = get().items.find((i) => i.vId === entryVid);

        if (!exists || (exists.quantity === 1 && quantity < 0)) {
          return;
        }

        exists.quantity += quantity;
        set((state) => ({
          items: state.items.map((item) => item),
        }));
      },
      updatePrice: (entryVid, amount) => {
        const exists = get().items.find((i) => i.vId === entryVid);

        if (!exists || (exists.quantity === 1 && amount < 0)) {
          return;
        }

        exists.totalPrice += amount * exists.singlePrice;
        set((state) => ({
          items: state.items.map((item) => item),
        }));
      },
      toggleCheck: (itemId) => {
        set((state) => ({
          items: state.items.map((item) => {
            if (item.vId === itemId) {
              return { ...item, checked: !item.checked };
            }
            return item;
          }),
        }));
      },
      removeChecks: () => {
        set((state) => ({
          items: state.items.filter((item) => !item.checked),
        }));
      },
    }),

    { name: 'cart-storage' },
  ),
);
