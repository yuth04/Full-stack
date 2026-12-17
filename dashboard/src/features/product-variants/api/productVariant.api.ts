import { api } from "@/api/client";
import type { ApiSuccess, PaginatedResponse } from "@/types/api";
import type { ProductVariant, ProductVariantInput } from "../types/types";

export const fetchProductVariantPage = (page = 1, limit = 10) =>
  api.get<never, PaginatedResponse<ProductVariant>>(
    "/dashboard/product-variants",
    { params: { page, limit } },
  );

export const fetchProductVariants = (productId: number) =>
  api.get<never, ApiSuccess<ProductVariant[]>>(
    `/dashboard/products/${productId}/variants`,
  );

export const fetchProductVariant = (productId: number, id: number) =>
  api.get<never, ApiSuccess<ProductVariant>>(
    `/dashboard/products/${productId}/variants/${id}`,
  );

export const createProductVariant = (
  productId: number,
  data: ProductVariantInput,
) =>
  api.post<never, ApiSuccess<ProductVariant>>(
    `/dashboard/products/${productId}/variants`,
    data,
  );

export const updateProductVariant = (
  productId: number,
  id: number,
  data: Partial<ProductVariantInput>,
) =>
  api.put<never, ApiSuccess<ProductVariant>>(
    `/dashboard/products/${productId}/variants/${id}`,
    data,
  );

export const deleteProductVariant = (productId: number, id: number) =>
  api.delete<never, ApiSuccess<null>>(
    `/dashboard/products/${productId}/variants/${id}`,
  );
