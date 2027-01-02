import { toast } from "@/components/ui/toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createProduct,
  updateProduct,
  deleteProduct,
} from "../api/product.api";
import { productKeys } from "@/features/products/lib/query-keys";
import { productVariantKeys } from "@/features/product-variants/lib/query-keys";
import { brandKeys } from "@/features/brands/lib/query-keys";
import { categoryKeys } from "@/features/categories/lib/query-keys";
import type { ProductFormInput } from "../types/product";

export const productMutationKeys = {
  create: ["products", "create"] as const,
  update: ["products", "update"] as const,
  delete: ["products", "delete"] as const,
};

export function useCreateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: productMutationKeys.create,
    mutationFn: (data: ProductFormInput) => createProduct(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: productVariantKeys.all });
      qc.invalidateQueries({ queryKey: productKeys.all });
      qc.invalidateQueries({ queryKey: brandKeys.all });
      qc.invalidateQueries({ queryKey: categoryKeys.all });
      toast.add({
        title: "Product created",
        description: "The product has been added successfully.",
        type: "success",
      });
    },
    onError: (error: Error) => {
      toast.add({
        title: "Creation failed",
        description: error.message || "Could not create the product.",
        type: "error",
      });
    },
  });
}

export function useUpdateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: productMutationKeys.update,
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: Partial<ProductFormInput>;
    }) => updateProduct(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: productVariantKeys.all });
      qc.invalidateQueries({ queryKey: productKeys.all });
      qc.invalidateQueries({ queryKey: brandKeys.all });
      qc.invalidateQueries({ queryKey: categoryKeys.all });
      toast.add({
        title: "Product updated",
        description: "The product changes have been saved.",
        type: "success",
      });
    },
    onError: (error: Error) => {
      toast.add({
        title: "Update failed",
        description: error.message || "Could not update the product.",
        type: "error",
      });
    },
  });
}

export function useDeleteProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: productMutationKeys.delete,
    mutationFn: (id: number) => deleteProduct(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: productKeys.all });
      qc.invalidateQueries({ queryKey: brandKeys.all });
      qc.invalidateQueries({ queryKey: categoryKeys.all });
      toast.add({
        title: "Product deleted",
        description: "The product has been removed.",
        type: "success",
      });
    },
    onError: (error: Error) => {
      toast.add({
        title: "Deletion failed",
        description: error.message || "Could not delete the product.",
        type: "error",
      });
    },
  });
}