import { api } from "@/api/client";
import type { PaginatedResponse, ApiSuccess } from "@/types/api";
import type { Product, ProductFormInput } from "../types/product";

// --- Queries ---
export const fetchProducts = (
  page = 1,
  limit = 10,
  categoryId?: number,
  brandId?: number,
) =>
  api.get<never, PaginatedResponse<Product>>("/dashboard/products", {
    params: {
      page,
      limit,
      ...(categoryId ? { categoryId } : {}),
      ...(brandId ? { brandId } : {}),
    },
  });

export const fetchProduct = (id: number) =>
  api.get<never, ApiSuccess<Product>>(`/dashboard/products/${id}`);

// --- Form Data Helper ---
function toFormData(data: Partial<ProductFormInput>): FormData {
  const fd = new FormData();
  (Object.entries(data) as [keyof ProductFormInput, unknown][]).forEach(
    ([k, v]) => {
      if (v === undefined || v === null) return;
      if (k === "isActive") {
        fd.append("isActive", v ? "true" : "false");
      } else if (k === "variants") {
        fd.append("variants", JSON.stringify(v));
      } else if (k === "image") {
        if (v instanceof File) fd.append("image", v);
      } else {
        fd.append(k, String(v));
      }
    },
  );
  return fd;
}

// --- Mutations ---
export const createProduct = (data: ProductFormInput) =>
  api.post<never, ApiSuccess<Product>>(
    "/dashboard/products",
    toFormData(data),
    {
      headers: { "Content-Type": "multipart/form-data" },
    },
  );

export const updateProduct = (id: number, data: Partial<ProductFormInput>) =>
  api.put<never, ApiSuccess<Product>>(
    `/dashboard/products/${id}`,
    toFormData(data),
    { headers: { "Content-Type": "multipart/form-data" } },
  );

export const deleteProduct = (id: number) =>
  api.delete<never, ApiSuccess<null>>(`/dashboard/products/${id}`);

// --- Legacy Object (If you still need it elsewhere) ---
export const productService = {
  getAll: fetchProducts,
  getById: fetchProduct,
  create: createProduct,
  update: updateProduct,
  delete: deleteProduct,
};
