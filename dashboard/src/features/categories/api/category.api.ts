import { api } from "@/api/client";
import type { ApiSuccess, PaginatedResponse } from "@/types/api";
import type { Category, CategoryFormInput } from "../types/category.type";

const toFormData = (data: Partial<CategoryFormInput>) => {
  const formData = new FormData();
  if (data.name !== undefined) formData.append("name", data.name);
  if (data.description !== undefined) {
    formData.append("description", data.description ?? "");
  }
  if (data.isActive !== undefined) {
    formData.append("isActive", String(data.isActive));
  }
  if (typeof File !== "undefined" && data.logo instanceof File) {
    formData.append("logo", data.logo);
  }
  return formData;
};

export const fetchCategories = (
  page = 1,
  limit = 10,
  search = "",
  includeProducts = true,
) =>
  api.get<never, PaginatedResponse<Category>>("/dashboard/categories", {
    params: {
      page,
      limit,
      ...(search.trim() ? { search: search.trim() } : {}),
      ...(!includeProducts ? { includeProducts: false } : {}),
    },
  });

export const fetchAllCategories = async (): Promise<Category[]> => {
  const firstPage = await fetchCategories(1, 100, "", false);
  const categories: Category[] = [...firstPage.data];

  for (let page = 2; page <= firstPage.pagination.last_page; page += 1) {
    const response = await fetchCategories(page, 100, "", false);
    categories.push(...response.data);
  }

  return categories;
};

export const fetchCategory = (id: number) =>
  api.get<never, ApiSuccess<Category>>(`/dashboard/categories/${id}`);

export const createCategory = (data: CategoryFormInput) =>
  api.post<never, ApiSuccess<Category>>(
    "/dashboard/categories",
    toFormData(data),
    { headers: { "Content-Type": "multipart/form-data" } },
  );

export const updateCategory = (id: number, data: Partial<CategoryFormInput>) =>
  api.put<never, ApiSuccess<Category>>(
    `/dashboard/categories/${id}`,
    toFormData(data),
    { headers: { "Content-Type": "multipart/form-data" } },
  );

export const deleteCategory = (id: number) =>
  api.delete<never, ApiSuccess<null>>(`/dashboard/categories/${id}`);
