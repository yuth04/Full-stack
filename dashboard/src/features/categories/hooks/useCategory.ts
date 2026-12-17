import { useQuery } from "@tanstack/react-query";

import {
  fetchAllCategories,
  fetchCategories,
  fetchCategory,
} from "../api/category.api";
import { categoryKeys } from "../lib/query-keys";

export function useCategories(enabled = true) {
  return useQuery({
    queryKey: categoryKeys.options(),
    queryFn: fetchAllCategories,
    enabled,
    staleTime: 60_000,
  });
}

export function useCategoryList(
  page: number,
  limit: number,
  search: string,
) {
  return useQuery({
    queryKey: categoryKeys.list(page, limit, search),
    queryFn: () => fetchCategories(page, limit, search),
    staleTime: 30_000,
  });
}

export function useCategory(id: number | undefined) {
  return useQuery({
    queryKey: categoryKeys.detail(id ?? 0),
    queryFn: () => fetchCategory(id!),
    enabled: typeof id === "number" && id > 0,
    staleTime: 30_000,
  });
}
