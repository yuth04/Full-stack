import type { ProductsQueryParams } from "../types/product.types";

export const productKeys = {
  all: ["products"] as const,

  lists: () => [...productKeys.all, "list"] as const,

  list: (filters: ProductsQueryParams) =>
    [...productKeys.lists(), filters] as const,

  details: () => [...productKeys.all, "detail"] as const,

  detail: (slug: string) =>
    [...productKeys.details(), slug] as const,
};