import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { CartItem, CartState } from "../types/cart.types";
import type { Product } from "@/features/shop/products/types/product.types";

const getItemKey = (productId: number, selectedColor?: string) =>
  selectedColor ? `${productId}-${selectedColor}` : String(productId);

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (product: Product, quantity = 1, selectedColor?: string) => {
        set((state) => {
          const key = getItemKey(product.id, selectedColor);
          const existing = state.items.find(
            (item) =>
              getItemKey(item.product.id, item.selectedColor) === key,
          );

          if (existing) {
            return {
              items: state.items.map((item) =>
                getItemKey(item.product.id, item.selectedColor) === key
                  ? { ...item, quantity: item.quantity + quantity }
                  : item,
              ),
            };
          }

          return {
            items: [...state.items, { product, quantity, selectedColor }],
          };
        });
      },

      removeItem: (productId: number, selectedColor?: string) => {
        const key = getItemKey(productId, selectedColor);
        set((state) => ({
          items: state.items.filter(
            (item) =>
              getItemKey(item.product.id, item.selectedColor) !== key,
          ),
        }));
      },

      updateQuantity: (
        productId: number,
        quantity: number,
        selectedColor?: string,
      ) => {
        const key = getItemKey(productId, selectedColor);
        if (quantity <= 0) {
          set((state) => ({
            items: state.items.filter(
              (item) =>
                getItemKey(item.product.id, item.selectedColor) !== key,
            ),
          }));
          return;
        }

        set((state) => ({
          items: state.items.map((item) =>
            getItemKey(item.product.id, item.selectedColor) === key
              ? { ...item, quantity }
              : item,
          ),
        }));
      },

      clearCart: () => set({ items: [] }),

      getTotalItems: () =>
        get().items.reduce((sum, item) => sum + item.quantity, 0),

      getTotalPrice: () =>
        get().items.reduce(
          (sum, item) =>
            sum + Number(item.product.price) * item.quantity,
          0,
        ),
    }),
    {
      name: "cart-storage",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);