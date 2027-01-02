"use client";

import * as React from "react";
import { Pencil, Plus } from "lucide-react";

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
import { Checkbox } from "@/components/ui/checkbox";

import { useProducts } from "@/features/products/hooks/useProducts";
import type { Product } from "@/features/products/types/product";

import {
  useCreateProductVariant,
  useUpdateProductVariant,
} from "../hooks/useProductVariantMutations";

import type { ProductVariant, ProductVariantInput } from "../types/types";

import { generateVariantSku } from "../utils/generateVariantSku";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  variant: ProductVariant | null;
  onSubmittingChange?: (state: { pending: boolean; isEdit: boolean }) => void;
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

function buildInitialForm(variant: ProductVariant | null): FormValues {
  if (!variant) return { ...EMPTY_FORM };

  return {
    productId: String(variant.productId),
    variantName: variant.variantName,
    sku: variant.sku ?? "",
    costPrice: variant.costPrice === undefined ? "" : String(variant.costPrice),
    sellingPrice: String(variant.sellingPrice),
    isActive: variant.isActive,
  };
}

export function ProductVariantFormDialog({
  open,
  onOpenChange,
  variant,
  onSubmittingChange,
}: Props) {
  const isEdit = Boolean(variant);

  const [values, setValues] = React.useState<FormValues>(EMPTY_FORM);

  const [initialValues, setInitialValues] =
    React.useState<FormValues>(EMPTY_FORM);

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

  // Notify parent about mutation state
  const notifyPending = React.useCallback(
    (pending: boolean) => {
      onSubmittingChange?.({
        pending,
        isEdit,
      });
    },
    [onSubmittingChange, isEdit],
  );

  // Initialize form
  React.useEffect(() => {
    if (!open) return;

    const nextInitial = buildInitialForm(variant);

    setError("");
    setProductPage(1);
    setAvailableProducts([]);
    setInitialValues(nextInitial);
    setValues(nextInitial);
  }, [open, variant]);

  // Collect paginated products
  React.useEffect(() => {
    if (!open || isEdit || !productsQuery.data) return;

    setAvailableProducts((current) => {
      const byId = new Map(
        (productPage === 1 ? [] : current).map((product) => [
          product.id,
          product,
        ]),
      );

      productsQuery.data.data.forEach((product) => {
        byId.set(product.id, product);
      });

      return Array.from(byId.values());
    });
  }, [open, isEdit, productPage, productsQuery.data]);

  // Update individual form fields
  const updateField = <K extends keyof FormValues>(
    key: K,
    value: FormValues[K],
  ) => {
    setValues((current) => ({
      ...current,
      [key]: value,
    }));
  };

  // Handle product selection and automatic SKU generation
  const handleProductChange = (productId: string | null) => {
    setError("");

    const selectedProductId = productId ?? "";

    updateField("productId", selectedProductId);

    if (!selectedProductId) {
      updateField("sku", "");
      return;
    }

    const generatedSku = generateVariantSku(Number(selectedProductId));

    updateField("sku", generatedSku);
  };

  // Required field validation
  const hasRequiredInput =
    values.variantName.trim().length > 0 &&
    values.costPrice.trim().length > 0 &&
    values.sellingPrice.trim().length > 0 &&
    values.sku.trim().length > 0 &&
    (isEdit || values.productId.trim().length > 0);

  // Detect changes
  const hasChanges =
    values.variantName.trim() !== initialValues.variantName.trim() ||
    values.sku.trim() !== initialValues.sku.trim() ||
    values.costPrice.trim() !== initialValues.costPrice.trim() ||
    values.sellingPrice.trim() !== initialValues.sellingPrice.trim() ||
    values.isActive !== initialValues.isActive ||
    (!isEdit && values.productId !== initialValues.productId);

  const isSubmitDisabled =
    isPending ||
    !hasRequiredInput ||
    (!isEdit && productsQuery.isError) ||
    (isEdit && !hasChanges);

  // Submit form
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

    if (!sku || sku.length > 100) {
      setError("A valid SKU is required.");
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
      sku,
      costPrice,
      sellingPrice,
      isActive: values.isActive,
    };

    // Close immediately on valid submit
    notifyPending(true);
    onOpenChange(false);

    const onSuccess = () => {
      notifyPending(false);
    };

    const onError = (mutationError: Error) => {
      notifyPending(false);
      setError(mutationError.message || "Could not save this variant.");
    };

    if (variant) {
      updateMutation.mutate(
        {
          id: variant.id,
          productId: variant.productId,
          data,
        },
        {
          onSuccess,
          onError,
        },
      );
    } else {
      createMutation.mutate(
        {
          productId,
          data,
        },
        {
          onSuccess,
          onError,
        },
      );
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
          {/* Product */}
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
                onValueChange={handleProductChange}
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

          {/* Variant name */}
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

          {/* Automatic SKU */}
          <div className="space-y-2">
            <Label htmlFor="variant-sku">SKU (Auto-generated)</Label>

            <Input
              id="variant-sku"
              value={values.sku}
              readOnly
              placeholder="Select a product to generate SKU"
              className="bg-muted font-mono"
              disabled={isPending}
            />

            <p className="text-xs text-muted-foreground">
              SKU is generated automatically when selecting a product.
            </p>
          </div>

          {/* Prices */}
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

          {/* Active status */}
          <div className="flex w-[150px] items-center gap-3 rounded-lg p-3 shadow-sm">
            <Checkbox
              id="variant-active"
              checked={values.isActive}
              onCheckedChange={(checked) =>
                updateField("isActive", Boolean(checked))
              }
              disabled={isPending}
            />

            <Label htmlFor="variant-active" className="cursor-pointer">
              Active
            </Label>
          </div>

          {/* Error */}
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Cancel
            </Button>

            <Button type="submit" disabled={isSubmitDisabled}>
              {isEdit ? "Save changes" : "Create variant"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
