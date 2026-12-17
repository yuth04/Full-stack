import { useQuery } from "@tanstack/react-query";
import {
  fetchAllBrands,
  fetchBrand,
  fetchBrands,
} from "../api/brand.api";
import { brandKeys } from "../lib/query-keys";

export function useBrands(enabled = true) {
  return useQuery({
    queryKey: brandKeys.options(),
    queryFn: fetchAllBrands,
    enabled,
    staleTime: 60_000,
  });
}

export function useBrandList(page: number, limit: number, search: string) {
  return useQuery({
    queryKey: brandKeys.list(page, limit, search),
    queryFn: () => fetchBrands(page, limit, search),
    staleTime: 30_000,
  });
}

export function useBrand(id: number | undefined) {
  return useQuery({
    queryKey: brandKeys.detail(id ?? 0),
    queryFn: () => fetchBrand(id!),
    enabled: typeof id === "number" && id > 0,
    staleTime: 30_000,
  });
}
