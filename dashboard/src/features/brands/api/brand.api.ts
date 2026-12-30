import { api } from "@/api/client";
import type { ApiSuccess, PaginatedResponse } from "@/types/api";
import type { Brand, BrandFormInput } from "../types/brand";

const toFormData = (data: Partial<BrandFormInput>) => {
  const formData = new FormData();
  if (data.name !== undefined) formData.append("name", data.name);
  if (data.isActive !== undefined) {
    formData.append("isActive", String(data.isActive));
  }
  if (typeof File !== "undefined" && data.logo instanceof File) {
    formData.append("logo", data.logo);
  }
  return formData;
};

export const fetchBrands = (
  page = 1,
  limit = 10,
  search = "",
  includeProducts = true,
) =>
  api.get<never, PaginatedResponse<Brand>>("/dashboard/brands", {
    params: {
      page,
      limit,
      ...(search.trim() ? { search: search.trim() } : {}),
      ...(!includeProducts ? { includeProducts: false } : {}),
    },
  });

export const fetchAllBrands = async (): Promise<Brand[]> => {
  const firstPage = await fetchBrands(1, 100, "", false);
  const brands: Brand[] = [...firstPage.data];

  for (let page = 2; page <= firstPage.pagination.last_page; page += 1) {
    const response = await fetchBrands(page, 100, "", false);
    brands.push(...response.data);
  }

  return brands;
};
export const fetchBrand = (id: number) =>
  api.get<never, ApiSuccess<Brand>>(`/dashboard/brands/${id}`);

export const createBrand = (data: BrandFormInput) =>
  api.post<never, ApiSuccess<Brand>>("/dashboard/brands", toFormData(data), {
    headers: { "Content-Type": "multipart/form-data" },
  });

export const updateBrand = (id: number, data: Partial<BrandFormInput>) =>
  api.put<never, ApiSuccess<Brand>>(
    `/dashboard/brands/${id}`,
    toFormData(data),
    { headers: { "Content-Type": "multipart/form-data" } },
  );

export const deleteBrand = (id: number) =>
  api.delete<never, ApiSuccess<null>>(`/dashboard/brands/${id}`);
