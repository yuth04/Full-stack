import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getProduct, getProducts } from "../services/product.service";
import type { ProductsQueryParams } from "../types/product.types";

export function useProducts(params: ProductsQueryParams) {
  return useQuery({
    queryKey: ["products", params],
    queryFn: () => getProducts(params),
    placeholderData: keepPreviousData,
  });
}

export function useProduct(slug?: string) {
  return useQuery({
    queryKey: ["product", slug],
    queryFn: () => getProduct(slug as string),
    enabled: Boolean(slug) && slug !== "undefined",
  });
}
export function useSimilarProducts(categorySlug?: string) {
  return useQuery({
    queryKey: ["similar-products", categorySlug],
    queryFn: () =>
      getProducts({
        page: 1,
        limit: 5,
        category: categorySlug,
        sort: "newest",
      }),
    enabled: Boolean(categorySlug),
  });
}
// export function useSimilarProducts(categorySlug?: string) {
//   return useQuery({
//     queryKey: ["similar-products", categorySlug],
//     queryFn: () =>
//       getProducts({
//         page: 1,
//         limit: 5,
//         category: categorySlug,
//         sort: "newest",
//       }),
//     enabled: Boolean(categorySlug),
//   });
// }
