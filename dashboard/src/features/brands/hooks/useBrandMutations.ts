import { useMutation, useQueryClient } from "@tanstack/react-query";

import { toast } from "@/components/ui/toast";
import { productKeys } from "@/features/products/lib/query-keys";
import {
  createBrand,
  deleteBrand,
  updateBrand,
} from "../api/brand.api";
import { brandKeys } from "../lib/query-keys";
import type { BrandFormInput } from "../types/brand";

export function useCreateBrand() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: BrandFormInput) => createBrand(data),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: brandKeys.all }),
        queryClient.invalidateQueries({ queryKey: productKeys.all }),
      ]);
      toast.add({
        title: "Brand created",
        description: "The brand has been added successfully.",
        type: "success",
      });
    },
    onError: (error: Error) => {
      toast.add({
        title: "Brand creation failed",
        description: error.message,
        type: "error",
      });
    },
  });
}

export function useUpdateBrand() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: Partial<BrandFormInput>;
    }) => updateBrand(id, data),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: brandKeys.all }),
        queryClient.invalidateQueries({ queryKey: productKeys.all }),
      ]);
      toast.add({
        title: "Brand updated",
        description: "The brand changes have been saved.",
        type: "success",
      });
    },
    onError: (error: Error) => {
      toast.add({
        title: "Brand update failed",
        description: error.message,
        type: "error",
      });
    },
  });
}

export function useDeleteBrand() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteBrand(id),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: brandKeys.all }),
        queryClient.invalidateQueries({ queryKey: productKeys.all }),
      ]);
      toast.add({
        title: "Brand deleted",
        description: "The brand has been removed.",
        type: "success",
      });
    },
    onError: (error: Error) => {
      toast.add({
        title: "Brand deletion failed",
        description: error.message,
        type: "error",
      });
    },
  });
}
