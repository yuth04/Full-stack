import type { Product } from "@/features/shop/products/types/product.types";

export interface WishlistState {
  items: Product[];
  addItem: (product: Product) => void;
  removeItem: (productId: number) => void;
  toggleItem: (product: Product) => void;
  clearWishlist: () => void;
  isInWishlist: (productId: number) => boolean;
  getTotalItems: () => number;
}