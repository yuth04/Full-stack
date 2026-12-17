"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/components/ui/toast";
import { inventoryKeys } from "@/features/inventory/lib/query-keys";
import { productKeys } from "@/features/products/lib/query-keys";
import {
  checkoutPosOrder,
  fetchPosCatalog,
  fetchPosWarehouses,
  searchCustomers,
  type PosCatalogParams,
} from "../api/pos.api";
import { orderKeys } from "@/features/orders/lib/query-keys";
import { posKeys } from "../lib/query-keys";
import type { PosCheckoutInput } from "../types/pos";

export function usePosWarehouses() {
  return useQuery({
    queryKey: posKeys.warehouses(),
    queryFn: fetchPosWarehouses,
    staleTime: 60_000,
  });
}

export function usePosCatalog(
  params: PosCatalogParams,
  enabled: boolean,
) {
  return useQuery({
    queryKey: posKeys.catalog(
      params.warehouseId,
      params.locationId,
      params.categoryId,
      params.search,
      params.page,
    ),
    queryFn: () => fetchPosCatalog(params),
    enabled,
    staleTime: 15_000,
  });
}

export function useCustomerSearch(search: string, enabled: boolean) {
  return useQuery({
    queryKey: posKeys.customers(search),
    queryFn: () => searchCustomers(search),
    enabled,
    staleTime: 30_000,
  });
}

export function usePosCheckout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      data,
      idempotencyKey,
    }: {
      data: PosCheckoutInput;
      idempotencyKey: string;
    }) => checkoutPosOrder(data, idempotencyKey),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: orderKeys.all }),
        queryClient.invalidateQueries({ queryKey: posKeys.all }),
        queryClient.invalidateQueries({ queryKey: inventoryKeys.all }),
        queryClient.invalidateQueries({ queryKey: productKeys.all }),
      ]);
      toast.add({
        title: "Order created",
        description: "The order and inventory movement were recorded.",
        type: "success",
      });
    },
    onError: (error: Error) => {
      toast.add({
        title: "Checkout failed",
        description: error.message,
        type: "error",
      });
    },
  });
}
