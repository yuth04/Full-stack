"use client";

import * as React from "react";
import { Loader2, Pencil, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useProducts } from "@/features/products/hooks/useProducts";
import type { Product } from "@/features/products/types/product";
import {
  useCreateProductVariant,
  useUpdateProductVariant,
} from "../hooks/useProductVariantMutations";
import type { ProductVariant, ProductVariantInput } from "../types/types";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  variant: ProductVariant | null;
}

interface FormValues {
  productId: string;
  variantName: string;
  sku: string;
  costPrice: string;
  sellingPrice: string;
  isActive: boolean;
}

const EMPTY_FORM: FormValues = {
  productId: "",
  variantName: "",
  sku: "",
  costPrice: "",
  sellingPrice: "",
  isActive: true,
};

const PRODUCTS_PER_PAGE = 100;

export function ProductVariantFormDialog({
  open,
  onOpenChange,
  variant,
}: Props) {
  const isEdit = Boolean(variant);
  const [values, setValues] = React.useState<FormValues>(EMPTY_FORM);
  const [error, setError] = React.useState("");
  const [productPage, setProductPage] = React.useState(1);
  const [availableProducts, setAvailableProducts] = React.useState<Product[]>(
    [],
  );
  const productsQuery = useProducts(
    productPage,
    PRODUCTS_PER_PAGE,
    open && !isEdit,
  );
  const createMutation = useCreateProductVariant();
  const updateMutation = useUpdateProductVariant();
  const isPending = createMutation.isPending || updateMutation.isPending;

  React.useEffect(() => {
    if (!open) return;

    setError("");
    setProductPage(1);
    setAvailableProducts([]);
    setValues(
      variant
        ? {
            productId: String(variant.productId),
            variantName: variant.variantName,
            sku: variant.sku ?? "",
            costPrice:
              variant.costPrice === undefined ? "" : String(variant.costPrice),
            sellingPrice: String(variant.sellingPrice),
            isActive: variant.isActive,
          }
        : EMPTY_FORM,
    );
  }, [open, variant]);

  React.useEffect(() => {
    if (!open || isEdit || !productsQuery.data) return;

    setAvailableProducts((current) => {
      const byId = new Map(
        (productPage === 1 ? [] : current).map((product) => [
          product.id,
          product,
        ]),
      );
      productsQuery.data.data.forEach((product) =>
        byId.set(product.id, product),
      );
      return Array.from(byId.values());
    });
  }, [open, isEdit, productPage, productsQuery.data]);

  const updateField = <K extends keyof FormValues>(
    key: K,
    value: FormValues[K],
  ) => {
    setValues((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    const productId = variant?.productId ?? Number(values.productId);
    const variantName = values.variantName.trim();
    const sku = values.sku.trim();
    const costPrice = Number(values.costPrice);
    const sellingPrice = Number(values.sellingPrice);

    if (!variant && (!Number.isSafeInteger(productId) || productId <= 0)) {
      setError("Select a product for this variant.");
      return;
    }
    if (!variantName || variantName.length > 150) {
      setError("Variant name is required and must be 150 characters or fewer.");
      return;
    }
    if (sku.length > 100) {
      setError("SKU must be 100 characters or fewer.");
      return;
    }
    if (
      !values.costPrice.trim() ||
      !Number.isFinite(costPrice) ||
      costPrice < 0
    ) {
      setError("Cost price must be a non-negative number.");
      return;
    }
    if (
      !values.sellingPrice.trim() ||
      !Number.isFinite(sellingPrice) ||
      sellingPrice < 0
    ) {
      setError("Selling price must be a non-negative number.");
      return;
    }

    const data: ProductVariantInput = {
      variantName,
      sku: sku || null,
      costPrice,
      sellingPrice,
      isActive: values.isActive,
    };
    const onSuccess = () => onOpenChange(false);
    const onError = (mutationError: Error) =>
      setError(mutationError.message || "Could not save this variant.");

    if (variant) {
      updateMutation.mutate(
        { id: variant.id, productId: variant.productId, data },
        { onSuccess, onError },
      );
    } else {
      createMutation.mutate({ productId, data }, { onSuccess, onError });
    }
  };

  const hasMoreProducts =
    (productsQuery.data?.pagination.total ?? 0) > availableProducts.length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[520px]">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              {isEdit ? (
                <Pencil className="size-5" />
              ) : (
                <Plus className="size-5" />
              )}
            </div>
            <div>
              <DialogTitle>
                {isEdit ? "Edit product variant" : "Add product variant"}
              </DialogTitle>
              <DialogDescription>
                {isEdit
                  ? "Update this variant’s details."
                  : "Choose a product and enter the variant details."}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isEdit ? (
            <div className="space-y-2">
              <Label>Product</Label>
              <Input
                value={
                  variant?.product?.productName ??
                  `Product #${variant?.productId ?? ""}`
                }
                disabled
              />
              <p className="text-xs text-muted-foreground">
                A variant cannot be moved to another product.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <Label htmlFor="variant-product">Product *</Label>
              <Select
                value={values.productId || undefined}
                onValueChange={(value) => updateField("productId", value ?? "")}
                disabled={
                  productsQuery.isLoading && availableProducts.length === 0
                }
              >
                <SelectTrigger id="variant-product" className="w-full">
                  <SelectValue>
                    {(value: string | null) => {
                      if (!value) {
                        return productsQuery.isLoading
                          ? "Loading products..."
                          : "Select product";
                      }

                      return (
                        availableProducts.find(
                          (product) => String(product.id) === value,
                        )?.productName ?? `Product #${value}`
                      );
                    }}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {availableProducts.map((product) => (
                    <SelectItem key={product.id} value={String(product.id)}>
                      {product.productName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {productsQuery.isError && (
                <div className="flex items-center justify-between gap-3 text-xs text-destructive">
                  <span>{productsQuery.error.message}</span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => productsQuery.refetch()}
                  >
                    Retry
                  </Button>
                </div>
              )}
              {hasMoreProducts && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={productsQuery.isFetching}
                  onClick={() => setProductPage((page) => page + 1)}
                >
                  {productsQuery.isFetching
                    ? "Loading..."
                    : "Load more products"}
                </Button>
              )}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="variant-name">Variant name *</Label>
            <Input
              id="variant-name"
              maxLength={150}
              value={values.variantName}
              onChange={(event) =>
                updateField("variantName", event.target.value)
              }
              placeholder="e.g. 16 GB / Black"
              disabled={isPending}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="variant-sku">SKU</Label>
            <Input
              id="variant-sku"
              maxLength={100}
              value={values.sku}
              onChange={(event) => updateField("sku", event.target.value)}
              placeholder="Optional SKU"
              disabled={isPending}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="variant-cost">Cost price *</Label>
              <Input
                id="variant-cost"
                type="number"
                min="0"
                step="0.01"
                value={values.costPrice}
                onChange={(event) =>
                  updateField("costPrice", event.target.value)
                }
                disabled={isPending}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="variant-selling">Selling price *</Label>
              <Input
                id="variant-selling"
                type="number"
                min="0"
                step="0.01"
                value={values.sellingPrice}
                onChange={(event) =>
                  updateField("sellingPrice", event.target.value)
                }
                disabled={isPending}
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={values.isActive}
              onChange={(event) =>
                updateField("isActive", event.target.checked)
              }
              disabled={isPending}
              className="size-4 accent-primary"
            />
            Active
          </label>

          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isPending || (!isEdit && productsQuery.isError)}
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Saving...
                </>
              ) : isEdit ? (
                "Save changes"
              ) : (
                "Create variant"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
