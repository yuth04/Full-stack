"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/components/ui/toast";
import {
  fetchCustomers,
  fetchCustomerById,
  updateCustomerStatus,
} from "../api/customer.api";
import { customerKeys } from "../lib/query-keys";
import type { FetchCustomersParams } from "../types/customer.types";

export function useCustomers(params: FetchCustomersParams) {
  return useQuery({
    queryKey: customerKeys.list(params),
    queryFn: () => fetchCustomers(params),
    placeholderData: (prev) => prev,
  });
}

export function useCustomer(id?: number) {
  return useQuery({
    queryKey: customerKeys.detail(id ?? 0),
    queryFn: () => fetchCustomerById(id as number),
    enabled: typeof id === "number" && id > 0,
    select: (res) => res.data,
  });
}

export function useUpdateCustomerStatus() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: ({ id, isActive }: { id: number; isActive: boolean }) =>
      updateCustomerStatus(id, isActive),
    onSuccess: (_res, { id, isActive }) => {
      qc.invalidateQueries({ queryKey: customerKeys.all });
      qc.invalidateQueries({ queryKey: customerKeys.detail(id) });

      toast.add({
        type: "success",
        title: isActive ? "Customer activated" : "Customer deactivated",
        description: isActive
          ? "Customer activated successfully."
          : "Customer deactivated successfully.",
      });
    },
    onError: (error: Error) => {
      toast.add({
        type: "error",
        title: "Update failed",
        description: error.message || "Failed to update customer status.",
      });
    },
  });
}
