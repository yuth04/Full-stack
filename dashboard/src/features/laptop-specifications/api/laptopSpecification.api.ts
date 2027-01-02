import { api } from "@/api/client";
import type { ApiSuccess, PaginatedResponse } from "@/types/api";

import type {
  LaptopSpecification,
  LaptopSpecificationFormValues,
  FetchLaptopSpecificationsParams,
} from "../types/laptopSpecification.types";

export function fetchLaptopSpecifications(
  params: FetchLaptopSpecificationsParams = {},
): Promise<PaginatedResponse<LaptopSpecification>> {
  return api.get("/dashboard/laptop-specifications", { params });
}

export function fetchLaptopSpecificationById(
  id: number,
): Promise<ApiSuccess<LaptopSpecification>> {
  return api.get(`/dashboard/laptop-specifications/${id}`);
}

export function createLaptopSpecification(
  data: LaptopSpecificationFormValues,
): Promise<ApiSuccess<LaptopSpecification>> {
  return api.post("/dashboard/laptop-specifications", data);
}

export function updateLaptopSpecification(
  id: number,
  data: Partial<LaptopSpecificationFormValues>,
): Promise<ApiSuccess<LaptopSpecification>> {
  return api.put(`/dashboard/laptop-specifications/${id}`, data);
}

export function deleteLaptopSpecification(
  id: number,
): Promise<ApiSuccess<null>> {
  return api.delete(`/dashboard/laptop-specifications/${id}`);
}
