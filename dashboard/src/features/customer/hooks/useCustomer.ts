"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/components/ui/toast";
import {
  fetchCustomers,
  fetchCustomerById,
  updateCustomerStatus,
  type FetchCustomersParams,
} from "../api/customer.api";
import { customerKeys } from "../lib/query-keys";

export function useCustomers(params: FetchCustomersParams = {}) {
  return useQuery({
    queryKey: customerKeys.list(params),
    queryFn: () => fetchCustomers(params),
    staleTime: 30_000,
    placeholderData: (prev) => prev,
  });
}

export function useCustomer(id?: number) {
  return useQuery({
    queryKey: customerKeys.detail(id ?? 0),
    queryFn: () => fetchCustomerById(id as number),
    enabled: typeof id === "number" && id > 0,
  });
}

export function useUpdateCustomerStatus() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: ({ id, isActive }: { id: number; isActive: boolean }) =>
      updateCustomerStatus(id, isActive),
    onSuccess: (_res, { isActive }) => {
      qc.invalidateQueries({ queryKey: customerKeys.all });
      toast.add({
        type: "success",
        description: isActive
          ? "Customer activated successfully."
          : "Customer deactivated successfully.",
      });
    },
    onError: (error: Error) => {
      toast.add({
        type: "error",
        description: error.message || "Failed to update customer status.",
      });
    },
  });
}
