import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { fetchProducts, fetchProduct } from "../api/product.api"; 
import type { PaginatedResponse, ApiSuccess } from "@/types/api";
import type { Product } from "../types/product";
import { productKeys } from "@/features/products/lib/query-keys";

// Get All
export function useProducts(
  page: number,
  limit: number,
  enabled = true,
  categoryId?: number,
  brandId?: number,
) {
  return useQuery<PaginatedResponse<Product>>({
    queryKey: productKeys.list(page, limit, categoryId, brandId),
    queryFn: () => fetchProducts(page, limit, categoryId, brandId),
    staleTime: 30_000,
    placeholderData: keepPreviousData,
    enabled,
  });
}

// Get by id
export function useProduct(id: number | undefined) {
  return useQuery<ApiSuccess<Product>>({
    queryKey: productKeys.detail(id ?? 0),
    queryFn: () => fetchProduct(id!),
    enabled: typeof id === "number" && id > 0,
    staleTime: 30_000,
  });
}