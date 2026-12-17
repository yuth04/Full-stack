import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  fetchProductVariantPage,
  fetchProductVariant,
  fetchProductVariants,
} from "../api/productVariant.api";
import { productVariantKeys } from "../lib/query-keys";

export function useProductVariantPage(page: number, limit: number) {
  return useQuery({
    queryKey: productVariantKeys.list(page, limit),
    queryFn: () => fetchProductVariantPage(page, limit),
    staleTime: 30_000,
    placeholderData: keepPreviousData,
  });
}

export function useProductVariants(productId: number | undefined) {
  return useQuery({
    queryKey: productVariantKeys.byProduct(productId ?? 0),
    queryFn: () => fetchProductVariants(productId!),
    enabled: typeof productId === "number" && productId > 0,
  });
}

export function useProductVariant(
  productId: number | undefined,
  id: number | undefined,
) {
  return useQuery({
    queryKey: productVariantKeys.detail(productId ?? 0, id ?? 0),
    queryFn: () => fetchProductVariant(productId!, id!),
    enabled:
      typeof productId === "number" &&
      productId > 0 &&
      typeof id === "number" &&
      id > 0,
  });
}
