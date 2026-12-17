import type { Product } from "@/features/shop/products/types/product.types";

export interface CartItem {
  product: Product;
  quantity: number;
  selectedColor?: string;
}

export interface CartState {
  items: CartItem[];
  addItem: (product: Product, quantity?: number, selectedColor?: string) => void;
  removeItem: (productId: number, selectedColor?: string) => void;
  updateQuantity: (
    productId: number,
    quantity: number,
    selectedColor?: string,
  ) => void;
  clearCart: () => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
}