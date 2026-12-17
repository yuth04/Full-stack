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
import { useDeleteBrand } from "../hooks/useBrandMutations";
import type { Brand } from "../types/brand";

interface Props {
  brand: Brand;
  onOpenChange: (open: boolean) => void;
}

export function DeleteBrandDialog({ brand, onOpenChange }: Props) {
  const [error, setError] = React.useState("");
  const deleteMutation = useDeleteBrand();
  const productCount = brand.products?.length ?? 0;

  const handleDelete = () => {
    setError("");
    deleteMutation.mutate(brand.id, {
      onSuccess: () => onOpenChange(false),
      onError: (mutationError) => setError(mutationError.message),
    });
  };

  return (
    <AlertDialog
      open
      onOpenChange={(open) => {
        if (!open && !deleteMutation.isPending) onOpenChange(false);
      }}
    >
      <AlertDialogContent className="sm:max-w-md">
        <AlertDialogHeader>
          <div className="mb-2 flex size-10 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <AlertTriangle className="size-5" />
          </div>
          <AlertDialogTitle>Delete this brand?</AlertDialogTitle>
          <AlertDialogDescription>
            This will permanently delete{" "}
            <span className="font-semibold text-foreground">
              {brand.name}
            </span>
            . Products will never be deleted. If products still use this brand,
            deletion will be blocked
            {productCount ? ` (${productCount} currently linked)` : ""}. Use
            Edit to deactivate a brand you need to keep.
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
              "Delete brand"
            )}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
