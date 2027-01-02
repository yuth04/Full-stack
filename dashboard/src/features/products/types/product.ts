import type {
  ProductVariant,
  ProductVariantInput,
} from "@/features/product-variants/types/types";
import type { Brand } from "@/features/brands/types/brand";
import type { Category } from "@/features/categories/types/category.type";

export type { Brand } from "@/features/brands/types/brand";
export type { Category } from "@/features/categories/types/category.type";

export interface LaptopSpecification {
  id: number;
  processor: string | null;
  generation: string | null;
  ram: string | null;
  storage: string | null;
  gpu: string | null;
  displaySize: string | null;
  resolution: string | null;
  refreshRate: string | null;
  battery: string | null;
  operatingSystem: string | null;
}

export interface Product {
  id: number;
  productName: string;
  description: string | null;
  availableStock?: number;
  /** Postgres NUMERIC → string */
  price: string;
  isActive: boolean;
  image: string | null;
  slug?: string | null;
  createdAt: string;
  updatedAt: string;
  category: Category | null;
  brand: Brand | null;
  variants: ProductVariant[];
  laptopSpecification: LaptopSpecification | null;
}

export interface ProductFormInput {
  productName: string;
  description?: string;
  price: number | string;
  isActive?: boolean;
  categoryId?: number | string;
  brandId?: number | string;
  image?: File | null;
  variants?: ProductVariantInput[];
}
