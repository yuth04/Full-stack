import { toast } from "@/components/ui/toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { productKeys } from "@/features/products/lib/query-keys";
import {
  createProductVariant,
  deleteProductVariant,
  updateProductVariant,
} from "../api/productVariant.api";
import { productVariantKeys } from "../lib/query-keys";
import type { ProductVariantInput } from "../types/types";

export const productVariantMutationKeys = {
  create: ["product-variants", "create"] as const,
  update: ["product-variants", "update"] as const,
  delete: ["product-variants", "delete"] as const,
};

function useInvalidateVariantQueries() {
  const queryClient = useQueryClient();

  return async (productId?: number) => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: productKeys.all }),
      queryClient.invalidateQueries({ queryKey: productVariantKeys.all }),
      ...(productId
        ? [
            queryClient.invalidateQueries({
              queryKey: productVariantKeys.byProduct(productId),
            }),
          ]
        : []),
    ]);
  };
}

export function useCreateProductVariant() {
  const invalidate = useInvalidateVariantQueries();

  return useMutation({
    mutationKey: productVariantMutationKeys.create,
    mutationFn: ({
      productId,
      data,
    }: {
      productId: number;
      data: ProductVariantInput;
    }) => createProductVariant(productId, data),
    onSuccess: async (_result, variables) => {
      await invalidate(variables.productId);
      toast.add({
        title: "Variant created",
        description: "The product variant has been added.",
        type: "success",
      });
    },
    onError: (error: Error) => {
      toast.add({
        title: "Variant creation failed",
        description: error.message,
        type: "error",
      });
    },
  });
}

export function useUpdateProductVariant() {
  const invalidate = useInvalidateVariantQueries();

  return useMutation({
    mutationKey: productVariantMutationKeys.update,
    mutationFn: ({
      id,
      productId,
      data,
    }: {
      id: number;
      productId: number;
      data: Partial<ProductVariantInput>;
    }) => updateProductVariant(productId, id, data),
    onSuccess: async (_result, variables) => {
      await invalidate(variables.productId);
      toast.add({
        title: "Variant updated",
        description: "The product variant has been saved.",
        type: "success",
      });
    },
    onError: (error: Error) => {
      toast.add({
        title: "Variant update failed",
        description: error.message,
        type: "error",
      });
    },
  });
}

export function useDeleteProductVariant() {
  const invalidate = useInvalidateVariantQueries();

  return useMutation({
    mutationKey: productVariantMutationKeys.delete,
    mutationFn: ({ id, productId }: { id: number; productId: number }) =>
      deleteProductVariant(productId, id),
    onSuccess: async (_result, variables) => {
      await invalidate(variables.productId);
      toast.add({
        title: "Variant deleted",
        description: "The product variant has been removed.",
        type: "success",
      });
    },
    onError: (error: Error) => {
      toast.add({
        title: "Variant deletion failed",
        description: error.message,
        type: "error",
      });
    },
  });
}