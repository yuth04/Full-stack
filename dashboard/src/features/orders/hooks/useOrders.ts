"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/components/ui/toast";
import {
  addOrderPayment,
  confirmOrderPayment,
  fetchOrder,
  fetchOrders,
  updateOrderStatus,
} from "../api/order.api";
import { orderKeys } from "../lib/query-keys";
import type { OrderFilters } from "../types/order";
import type { PosPaymentInput } from "@/features/pos/types/pos";

export function useOrders(filters: OrderFilters) {
  return useQuery({
    queryKey: orderKeys.list(filters),
    queryFn: () => fetchOrders(filters),
    placeholderData: (previous) => previous,
  });
}

export function useOrder(id: number) {
  return useQuery({
    queryKey: orderKeys.detail(id),
    queryFn: () => fetchOrder(id),
    enabled: Number.isSafeInteger(id) && id > 0,
  });
}

function useOrderInvalidation(orderId?: number) {
  const queryClient = useQueryClient();
  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: orderKeys.all }),
      ...(orderId
        ? [queryClient.invalidateQueries({ queryKey: orderKeys.detail(orderId) })]
        : []),
    ]);
  };
}

export function useUpdateOrderStatus(orderId: number) {
  const invalidate = useOrderInvalidation(orderId);
  return useMutation({
    mutationFn: (status: "processing" | "completed" | "cancelled") =>
      updateOrderStatus(orderId, status),
    onSuccess: async () => {
      await invalidate();
      toast.add({ title: "Order updated", type: "success" });
    },
    onError: (error: Error) => {
      toast.add({
        title: "Order update failed",
        description: error.message,
        type: "error",
      });
    },
  });
}

export function useAddOrderPayment(orderId: number) {
  const invalidate = useOrderInvalidation(orderId);
  return useMutation({
    mutationFn: ({
      payment,
      idempotencyKey,
    }: {
      payment: PosPaymentInput;
      idempotencyKey: string;
    }) => addOrderPayment(orderId, payment, idempotencyKey),
    onSuccess: async () => {
      await invalidate();
      toast.add({ title: "Payment recorded", type: "success" });
    },
    onError: (error: Error) => {
      toast.add({
        title: "Payment could not be recorded",
        description: error.message,
        type: "error",
      });
    },
  });
}

export function useConfirmOrderPayment(orderId: number) {
  const invalidate = useOrderInvalidation(orderId);
  return useMutation({
    mutationFn: confirmOrderPayment,
    onSuccess: async () => {
      await invalidate();
      toast.add({ title: "Payment confirmed", type: "success" });
    },
    onError: (error: Error) => {
      toast.add({
        title: "Payment confirmation failed",
        description: error.message,
        type: "error",
      });
    },
  });
}
