import { api } from "@/api/client";
import type { ApiSuccess, PaginatedResponse } from "@/types/api";
import type {
  PosCatalogResponse,
  PosCheckoutInput,
  PosCustomer,
  PosWarehouse,
} from "../types/pos";
import type { Order } from "@/features/orders/types/order";

export interface PosCatalogParams {
  warehouseId: number;
  locationId: number | null;
  categoryId?: number;
  search?: string;
  page?: number;
  limit?: number;
}

export const fetchPosWarehouses = () =>
  api.get<never, ApiSuccess<PosWarehouse[]>>("/dashboard/pos/warehouses");

export const fetchPosCatalog = (params: PosCatalogParams) =>
  api.get<never, PosCatalogResponse>("/dashboard/pos/catalog", {
    params: {
      ...params,
      locationId: params.locationId ?? "none",
      ...(params.search?.trim() ? { search: params.search.trim() } : {}),
    },
  });

export const searchCustomers = (search: string) =>
  api.get<never, PaginatedResponse<PosCustomer>>("/dashboard/customers", {
    params: { page: 1, limit: 10, ...(search.trim() ? { search: search.trim() } : {}) },
  });

export const checkoutPosOrder = (
  data: PosCheckoutInput,
  idempotencyKey: string,
) =>
  api.post<never, ApiSuccess<Order>>("/dashboard/pos/checkout", data, {
    headers: { "Idempotency-Key": idempotencyKey },
  });
