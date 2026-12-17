"use client";

import * as React from "react";
import { AlertTriangle, Loader2 } from "lucide-react";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useDeleteProductVariant } from "../hooks/useProductVariantMutations";
import type { ProductVariant } from "../types/types";

interface Props {
  variant: ProductVariant | null;
  onOpenChange: (open: boolean) => void;
}

export function DeleteProductVariantDialog({
  variant,
  onOpenChange,
}: Props) {
  const [error, setError] = React.useState("");
  const deleteMutation = useDeleteProductVariant();

  React.useEffect(() => {
    setError("");
  }, [variant?.id]);

  const handleDelete = () => {
    if (!variant) return;

    setError("");
    deleteMutation.mutate(
      { id: variant.id, productId: variant.productId },
      {
        onSuccess: () => onOpenChange(false),
        onError: (mutationError) => setError(mutationError.message),
      },
    );
  };

  return (
    <AlertDialog
      open={Boolean(variant)}
      onOpenChange={(open) => {
        if (!open && !deleteMutation.isPending) onOpenChange(false);
      }}
    >
      <AlertDialogContent className="sm:max-w-md">
        <AlertDialogHeader>
          <div className="mb-2 flex size-10 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <AlertTriangle className="size-5" />
          </div>
          <AlertDialogTitle>Delete this product variant?</AlertDialogTitle>
          <AlertDialogDescription>
            This will permanently remove{" "}
            <span className="font-semibold text-foreground">
              {variant?.variantName}
            </span>
            . Variants referenced by serial numbers or inventory batches cannot
            be deleted.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleteMutation.isPending}>
            Cancel
          </AlertDialogCancel>
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={deleteMutation.isPending}
          >
            {deleteMutation.isPending ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" />
                Deleting...
              </>
            ) : (
              "Delete variant"
            )}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
