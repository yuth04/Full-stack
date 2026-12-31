import { api } from "@/api/client";
import type { PaginatedResponse, ApiSuccess } from "@/types/api";
import type { Customer } from "../types/customer.types";

export interface FetchCustomersParams {
  page?: number;
  limit?: number;
  search?: string;
}

export function fetchCustomers(
  params: FetchCustomersParams = {},
): Promise<PaginatedResponse<Customer>> {
  return api.get<never, PaginatedResponse<Customer>>("/dashboard/customers", { params });
}

export function fetchCustomerById(id: number): Promise<ApiSuccess<Customer>> {
  return api.get<never, ApiSuccess<Customer>>(`/dashboard/customers/${id}`);
}

export function updateCustomerStatus(
  id: number,
  isActive: boolean,
): Promise<ApiSuccess<Customer>> {
  return api.patch<never, ApiSuccess<Customer>>(`/dashboard/customers/${id}/status`, {
    isActive,
  });
}