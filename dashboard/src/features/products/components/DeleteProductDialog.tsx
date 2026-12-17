"use client";

import { Loader2, AlertTriangle } from "lucide-react";
import type { Product } from "../types/product";
import { useDeleteProduct } from "../hooks/useProductMutations";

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

interface Props {
  product: Product | null;
  onOpenChange: (open: boolean) => void;
}

export function DeleteProductDialog({ product, onOpenChange }: Props) {
  const deleteMut = useDeleteProduct();

  const handleConfirm = () => {
    if (!product) return;

    deleteMut.mutate(product.id, {
      onSuccess: () => {
        onOpenChange(false); // Close dialog on success
      },
      onError: (err) => {
        alert(err.message); // Replace with toast if you have one
        onOpenChange(false);
      },
    });
  };

  return (
    <AlertDialog
      open={!!product}
      onOpenChange={(open) => !open && onOpenChange(false)}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-destructive/10">
            <AlertTriangle className="h-5 w-5 text-destructive" />
          </div>
          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete the product
            <span className="font-semibold text-foreground">
              {" "}"{product?.productName}"{" "}
            </span>
            and remove its data from our servers.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleteMut.isPending}>
            Cancel
          </AlertDialogCancel>
          <Button
            variant="destructive"
            onClick={handleConfirm}
            disabled={deleteMut.isPending}
          >
            {deleteMut.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Deleting...
              </>
            ) : (
              "Delete Product"
            )}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}