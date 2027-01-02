import { useMutation, useQueryClient } from "@tanstack/react-query";

import { toast } from "@/components/ui/toast";
import { productKeys } from "@/features/products/lib/query-keys";
import {
  createCategory,
  deleteCategory,
  updateCategory,
} from "../api/category.api";
import { categoryKeys } from "../lib/query-keys";
import type { CategoryFormInput } from "../types/category.type";

export const categoryMutationKeys = {
  create: ["categories", "create"] as const,
  update: ["categories", "update"] as const,
  delete: ["categories", "delete"] as const,
};

export function useCreateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: categoryMutationKeys.create,
    mutationFn: (data: CategoryFormInput) => createCategory(data),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: categoryKeys.all }),
        queryClient.invalidateQueries({ queryKey: productKeys.all }),
      ]);
      toast.add({
        title: "Category created",
        description: "The category has been added successfully.",
        type: "success",
      });
    },
    onError: (error: Error) => {
      toast.add({
        title: "Category creation failed",
        description: error.message,
        type: "error",
      });
    },
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: categoryMutationKeys.update,
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: Partial<CategoryFormInput>;
    }) => updateCategory(id, data),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: categoryKeys.all }),
        queryClient.invalidateQueries({ queryKey: productKeys.all }),
      ]);
      toast.add({
        title: "Category updated",
        description: "The category changes have been saved.",
        type: "success",
      });
    },
    onError: (error: Error) => {
      toast.add({
        title: "Category update failed",
        description: error.message,
        type: "error",
      });
    },
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: categoryMutationKeys.delete,
    mutationFn: (id: number) => deleteCategory(id),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: categoryKeys.all }),
        queryClient.invalidateQueries({ queryKey: productKeys.all }),
      ]);
      toast.add({
        title: "Category deleted",
        description: "The category has been removed.",
        type: "success",
      });
    },
    onError: (error: Error) => {
      toast.add({
        title: "Category deletion failed",
        description: error.message,
        type: "error",
      });
    },
  });
}
