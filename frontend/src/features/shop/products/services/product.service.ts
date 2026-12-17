import api from "@/api/client";
import axios from "axios";
import type {
  Product,
  ProductsQueryParams,
  ProductsResponse,
  SingleProductResponse,
} from "../types/product.types";

const ALLOWED_SORTS = [
  "newest",
  "price_asc",
  "price_desc",
  "name_asc",
] as const;

type SortValue = (typeof ALLOWED_SORTS)[number];

function normalizeSort(sort?: string): SortValue {
  if (sort && (ALLOWED_SORTS as readonly string[]).includes(sort)) {
    return sort as SortValue;
  }
  return "newest";
}
export async function getProducts(
  params: ProductsQueryParams,
): Promise<ProductsResponse> {
  const query = new URLSearchParams();

  query.set("page", String(params.page));
  query.set("limit", String(params.limit));
  if (params.search) query.set("q", params.search); // backend uses `q`
  if (params.sort) query.set("sort", params.sort);
  // slug
  if (params.category) query.set("category", params.category);
  if (params.brand) query.set("brand", params.brand);
  // id
  if (params.categoryId != null)
    query.set("categoryId", String(params.categoryId));
  if (params.brandId != null) query.set("brandId", String(params.brandId));
  // filter
  if (params.minPrice != null) query.set("minPrice", String(params.minPrice));
  if (params.maxPrice != null) query.set("maxPrice", String(params.maxPrice));
  const { data } = await api.get<ProductsResponse>(
    `/public/products?${query.toString()}`,
  );
  return data;
}
export async function getProduct(slug: string): Promise<Product> {
  try {
    const { data } = await api.get<SingleProductResponse>(
      `/public/products/${slug}`,
    );
    return data.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.message ||
          error.message ||
          "Failed to fetch product",
      );
    }
    throw new Error("Failed to fetch product");
  }
}
