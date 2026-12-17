import { api } from "@/api/client";
import type { ApiSuccess } from "@/types/api";
import type {
  Order,
  OrderFilters,
  OrderListResponse,
  OrderPayment,
} from "../types/order";
import type { PosPaymentInput } from "@/features/pos/types/pos";

export const fetchOrders = (filters: OrderFilters) =>
  api.get<never, OrderListResponse>("/dashboard/orders", {
    params: {
      page: filters.page,
      limit: filters.limit,
      ...(filters.search.trim() ? { search: filters.search.trim() } : {}),
      ...(filters.orderType ? { orderType: filters.orderType } : {}),
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.paymentStatus ? { paymentStatus: filters.paymentStatus } : {}),
      ...(filters.from ? { from: filters.from } : {}),
      ...(filters.to ? { to: filters.to } : {}),
    },
  });

export const fetchOrder = (id: number) =>
  api.get<never, ApiSuccess<Order>>(`/dashboard/orders/${id}`);

export const updateOrderStatus = (
  id: number,
  status: "processing" | "completed" | "cancelled",
) =>
  api.put<never, ApiSuccess<Order>>(`/dashboard/orders/${id}/status`, { status });

export const addOrderPayment = (
  id: number,
  payment: PosPaymentInput,
  idempotencyKey: string,
) =>
  api.post<never, ApiSuccess<OrderPayment>>(
    `/dashboard/orders/${id}/payments`,
    payment,
    { headers: { "Idempotency-Key": idempotencyKey } },
  );

export const confirmOrderPayment = (paymentId: number) =>
  api.post<never, ApiSuccess<OrderPayment>>(
    `/dashboard/orders/payments/${paymentId}/confirm`,
  );
