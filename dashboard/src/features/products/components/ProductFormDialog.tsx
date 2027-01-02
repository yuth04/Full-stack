"use client";

import * as React from "react";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Package,
  ImagePlus,
  X,
  Plus,
  Pencil,
  ChevronDown,
  Check,
  Trash2,
} from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { usePermissions } from "@/features/auth/hooks/usePermissions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";

// Import hooks
import {
  useCreateProduct,
  useUpdateProduct,
} from "../hooks/useProductMutations";
import { useProduct } from "../hooks/useProducts";
import { useCategories } from "@/features/categories/hooks/useCategory";
import { useBrands } from "@/features/brands/hooks/useBrand";

// Import types & schemas
import type {
  Brand,
  Category,
  Product,
  ProductFormInput,
} from "../types/product";
import {
  productSchemas,
  type ProductFormInputValues,
  type ProductFormValues,
} from "../schemas/product";

// Import utils
import { buildImageUrl } from "@/lib/image";
import { generateVariantSku } from "../utils/generateVariantSku";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: Product | null;
  onSubmittingChange?: (state: { pending: boolean; isEdit: boolean }) => void;
}

function extractList<T extends { id: number; name: string }>(
  raw: unknown,
): T[] {
  if (Array.isArray(raw)) return raw;
  if (raw && typeof raw === "object") {
    const obj = raw as { data?: unknown; items?: unknown };
    if (Array.isArray(obj.data)) return obj.data;
    if (Array.isArray(obj.items)) return obj.items;
    if (obj.data && typeof obj.data === "object") {
      const nested = obj.data as { data?: unknown; items?: unknown };
      if (Array.isArray(nested.data)) return nested.data;
      if (Array.isArray(nested.items)) return nested.items;
    }
  }
  return [];
}

interface NameSelectProps {
  value: number | undefined;
  onChange: (val: number | undefined) => void;
  options: Array<Category | Brand>;
  placeholder: string;
  loadingText: string;
  isLoading: boolean;
  disabled?: boolean;
}

function NameSelect({
  value,
  onChange,
  options,
  placeholder,
  loadingText,
  isLoading,
  disabled,
}: NameSelectProps) {
  const [openMenu, setOpenMenu] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!openMenu) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpenMenu(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [openMenu]);

  const selectedOption = options.find((item) => item.id === value);

  return (
    <div ref={containerRef} className="relative w-full">
      <button
        type="button"
        disabled={disabled || isLoading}
        onClick={() => setOpenMenu((prev) => !prev)}
        className="flex h-9 w-full items-center justify-between rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs transition-colors hover:bg-accent/40 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <span
          className={
            selectedOption
              ? "truncate text-foreground"
              : "truncate text-muted-foreground"
          }
        >
          {isLoading
            ? loadingText
            : selectedOption
              ? selectedOption.name
              : placeholder}
        </span>
        <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
      </button>

      {openMenu && !disabled && !isLoading && (
        <div className="absolute z-50 mt-1 max-h-56 w-full overflow-y-auto rounded-md border bg-popover p-1 text-popover-foreground shadow-md">
          {options.length === 0 ? (
            <div className="px-2.5 py-1.5 text-sm text-muted-foreground">
              No options available
            </div>
          ) : (
            options.map((item) => {
              const isSelected = item.id === value;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onChange(item.id);
                    setOpenMenu(false);
                  }}
                  className="flex w-full items-center justify-between rounded-sm px-2.5 py-1.5 text-left text-sm hover:bg-accent hover:text-accent-foreground"
                >
                  <span className="truncate">{item.name}</span>
                  {isSelected && <Check className="ml-2 h-4 w-4 shrink-0" />}
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

export function ProductFormDialog({
  open,
  onOpenChange,
  product,
  onSubmittingChange,
}: Props) {
  const isEdit = Boolean(product?.id);
  const { can } = usePermissions();
  const canReadVariants = can("product_variant.read");
  const canCreateVariant = can("product_variant.create");
  const canUpdateVariant = can("product_variant.update");
  const canDeleteVariant = can("product_variant.delete");
  const canBulkManageVariants =
    canCreateVariant && canUpdateVariant && canDeleteVariant;
  const canReadCategories = can("category.read");
  const canReadBrands = can("brand.read");

  // Fetch full product details if editing
  const { data: detail, isLoading: isLoadingDetail } = useProduct(
    open && product?.id ? product.id : undefined,
  );
  const currentProduct = detail?.data ?? product;

  const { data: categoriesData, isLoading: isLoadingCategories } =
    useCategories(canReadCategories);
  const { data: brandsData, isLoading: isLoadingBrands } =
    useBrands(canReadBrands);

  const categories = React.useMemo(
    () => extractList<Category>(categoriesData),
    [categoriesData],
  );
  const brands = React.useMemo(
    () => extractList<Brand>(brandsData),
    [brandsData],
  );

  const createMut = useCreateProduct();
  const updateMut = useUpdateProduct();
  const isPending = isEdit ? updateMut.isPending : createMut.isPending;

  // Setup React Hook Form with Zod
  const form = useForm<ProductFormInputValues, unknown, ProductFormValues>({
    resolver: zodResolver(productSchemas),
    defaultValues: {
      productName: "",
      description: "",
      price: 0,
      isActive: true,
      categoryId: undefined,
      brandId: undefined,
      variants: [],
    },
  });

  const {
    fields: variantFields,
    append: appendVariant,
    remove: removeVariant,
  } = useFieldArray({
    control: form.control,
    name: "variants",
    keyName: "fieldKey",
  });

  // Local state just for the image (since Zod/Form doesn't handle File objects well)
  const [imageFile, setImageFile] = React.useState<File | null>(null);
  const [preview, setPreview] = React.useState<string | null>(null);
  const [existingImage, setExistingImage] = React.useState<string | null>(null);
  const [imageRemoved, setImageRemoved] = React.useState(false);
  const [error, setError] = React.useState("");
  const [removeVariantIndex, setRemoveVariantIndex] = React.useState<
    number | null
  >(null);
  const isFormLocked = isPending || (isEdit && isLoadingDetail);

  const productNameValue = form.watch("productName") ?? "";
  const hasRequiredInput = productNameValue.trim().length > 0;
  const hasMediaChange = Boolean(imageFile) || imageRemoved;
  const hasChanges = form.formState.isDirty || hasMediaChange;
  const isSubmitDisabled =
    isFormLocked || !hasRequiredInput || (isEdit && !hasChanges);

  const notifyPending = React.useCallback(
    (pending: boolean) => {
      onSubmittingChange?.({ pending, isEdit });
    },
    [onSubmittingChange, isEdit],
  );

  // Reset form when dialog opens/closes
  React.useEffect(() => {
    if (!open) return;

    setError("");
    setPreview(null);
    setImageRemoved(false);
    setImageFile(null);

    if (!currentProduct) {
      form.reset({
        productName: "",
        description: "",
        price: 0,
        isActive: true,
        categoryId: undefined,
        brandId: undefined,
        variants: [],
      });
      setExistingImage(null);
      return;
    }

    form.reset({
      productName: currentProduct.productName ?? "",
      description: currentProduct.description ?? "",
      price: Number(currentProduct.price) || 0,
      isActive: currentProduct.isActive ?? true,
      categoryId: currentProduct.category?.id,
      brandId: currentProduct.brand?.id,
      variants: (currentProduct.variants ?? []).map((variant) => ({
        id: variant.id,
        variantName: variant.variantName,
        sku: variant.sku ?? "",
        costPrice: Number(variant.costPrice) || 0,
        sellingPrice: Number.isFinite(Number(variant.sellingPrice))
          ? Number(variant.sellingPrice)
          : Number(currentProduct.price) || 0,
        isActive: variant.isActive ?? true,
      })),
    });

    setExistingImage(currentProduct.image ?? null);
  }, [open, currentProduct, form]);

  // Handle local image preview
  React.useEffect(() => {
    if (!imageFile) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(imageFile);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      e.target.value = "";
      return;
    }

    setError("");
    setImageRemoved(false);
    setImageFile(file);
    e.target.value = "";
  };

  const removeImage = () => {
    setImageFile(null);
    setPreview(null);
    setExistingImage(null);
    setImageRemoved(true);
  };

  const onInvalid = (errors: typeof form.formState.errors) => {
    const firstVariantError = Array.isArray(errors.variants)
      ? errors.variants.find(Boolean)
      : undefined;

    const message =
      errors.productName?.message ||
      errors.price?.message ||
      firstVariantError?.variantName?.message ||
      firstVariantError?.sku?.message ||
      firstVariantError?.costPrice?.message ||
      firstVariantError?.sellingPrice?.message ||
      "Please check the highlighted fields before saving.";

    setError(String(message));
  };

  const onSubmit = (data: ProductFormValues) => {
    setError("");

    if (isEdit && isLoadingDetail) {
      setError("Wait for product details to finish loading before saving.");
      return;
    }

    const payload: ProductFormInput = {
      productName: data.productName.trim(),
      description: data.description || undefined,
      price: data.price,
      isActive: data.isActive,
      categoryId: data.categoryId || undefined,
      brandId: data.brandId || undefined,
      image: imageFile ?? undefined,
      ...(canReadVariants && canBulkManageVariants
        ? {
            variants: data.variants.map((variant) => ({
              ...variant,
              sku: variant.sku?.trim() || null,
            })),
          }
        : {}),
    };

    // Close immediately on valid submit and hand the overlay state to ProductListPage
    setImageFile(null);
    setPreview(null);
    notifyPending(true);
    onOpenChange(false);

    const handleSettledError = (err: Error) => {
      notifyPending(false);
      setError(err.message || "Something went wrong.");
    };

    if (isEdit && product?.id) {
      updateMut.mutate(
        { id: product.id, data: payload },
        {
          onSuccess: () => notifyPending(false),
          onError: handleSettledError,
        },
      );
    } else {
      createMut.mutate(payload, {
        onSuccess: () => notifyPending(false),
        onError: handleSettledError,
      });
    }
  };

  const imageUrl =
    preview || (!imageRemoved ? buildImageUrl(existingImage) : null);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[580px]">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              {isEdit ? (
                <Pencil className="h-5 w-5" />
              ) : (
                <Package className="h-5 w-5" />
              )}
            </div>
            <div>
              <DialogTitle className="text-xl">
                {isEdit ? "Edit Product" : "Add New Product"}
              </DialogTitle>
              <DialogDescription>
                {isEdit
                  ? "Update your product information."
                  : "Add a new product to your inventory."}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form
          onSubmit={form.handleSubmit(onSubmit, onInvalid)}
          className="space-y-5 pt-2"
        >
          {/* Image Upload */}
          <div className="space-y-2">
            <Label>Product Image</Label>
            <div className="flex items-center gap-4">
              <div className="relative flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-muted">
                {imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={imageUrl}
                    alt="Product preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <ImagePlus className="h-8 w-8 text-muted-foreground" />
                )}

                {imageUrl && (
                  <button
                    type="button"
                    onClick={removeImage}
                    className="absolute right-1 top-1 rounded-full bg-black/70 p-1.5 text-white hover:bg-black"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
              <div className="space-y-2">
                <Label
                  htmlFor="product-image"
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm hover:bg-muted"
                >
                  <ImagePlus className="h-4 w-4" />
                  Upload Image
                </Label>
                <Input
                  id="product-image"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={isFormLocked}
                  onChange={handleImageChange}
                />
                <p className="text-xs text-muted-foreground">
                  PNG, JPG or WEBP
                </p>
              </div>
            </div>
          </div>

          {/* Product Name */}
          <div className="space-y-2">
            <Label htmlFor="productName">Product Name *</Label>
            <Input
              id="productName"
              placeholder="Enter product name"
              {...form.register("productName")}
              disabled={isFormLocked}
            />
            {form.formState.errors.productName && (
              <p className="text-xs text-destructive">
                {form.formState.errors.productName.message}
              </p>
            )}
          </div>

          {/* Price */}
          <div className="space-y-2">
            <Label htmlFor="price">Price *</Label>
            <Input
              id="price"
              type="number"
              min="0"
              step="0.01"
              placeholder="0.00"
              {...form.register("price", { valueAsNumber: true })}
              disabled={isFormLocked}
            />
            {form.formState.errors.price && (
              <p className="text-xs text-destructive">
                {form.formState.errors.price.message}
              </p>
            )}
          </div>

          {canReadVariants && (
            <section className="space-y-3 rounded-lg border p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold">Product Variants</h3>
                  <p className="text-xs text-muted-foreground">
                    Set variant name, SKU, cost, selling price, and status.
                  </p>
                </div>
                {canBulkManageVariants && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isFormLocked}
                    onClick={() =>
                      appendVariant({
                        variantName: "",
                        sku: generateVariantSku(),
                        costPrice: 0,
                        sellingPrice: 0,
                        isActive: true,
                      })
                    }
                  >
                    <Plus className="mr-1 h-4 w-4" />
                    Add Variant
                  </Button>
                )}
              </div>

              {isEdit && isLoadingDetail ? (
                <p className="text-sm text-muted-foreground">
                  Loading existing variants...
                </p>
              ) : variantFields.length === 0 ? (
                <p className="rounded-md bg-muted/50 p-3 text-sm text-muted-foreground">
                  No variants yet. Add one or save the product without variants.
                </p>
              ) : (
                <div className="space-y-3">
                  {variantFields.map((variant, index) => {
                    const variantErrors =
                      form.formState.errors.variants?.[index];
                    const variantId = form.getValues(`variants.${index}.id`);
                    const variantLocked =
                      isFormLocked || !canBulkManageVariants;
                    const canRemoveVariant = canBulkManageVariants;

                    return (
                      <div
                        key={variant.fieldKey}
                        className="space-y-3 rounded-md bg-muted/30 p-3"
                      >
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium">
                            Variant {index + 1}
                          </p>
                          {canRemoveVariant && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-sm"
                              aria-label={`Remove variant ${index + 1}`}
                              disabled={isFormLocked}
                              onClick={() => {
                                if (variantId) {
                                  setRemoveVariantIndex(index);
                                } else {
                                  removeVariant(index);
                                }
                              }}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          )}
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                          <div className="space-y-1.5">
                            <Label htmlFor={`variant-name-${index}`}>
                              Variant Name *
                            </Label>
                            <Input
                              id={`variant-name-${index}`}
                              {...form.register(
                                `variants.${index}.variantName`,
                              )}
                              disabled={variantLocked}
                            />
                            {variantErrors?.variantName?.message && (
                              <p className="text-xs text-destructive">
                                {variantErrors.variantName.message}
                              </p>
                            )}
                          </div>

                          <div className="space-y-1.5 ">
                            <Label htmlFor={`variant-sku-${index}`}>
                              SKU (Auto-generated)
                            </Label>
                            <Input
                              id={`variant-sku-${index}`}
                              {...form.register(`variants.${index}.sku`)}
                              readOnly
                              className="bg-muted font-mono hover:cursor-not-allowed"
                              disabled
                            />
                            {variantErrors?.sku?.message && (
                              <p className="text-xs text-destructive">
                                {variantErrors.sku.message}
                              </p>
                            )}
                          </div>

                          <div className="space-y-1.5">
                            <Label htmlFor={`variant-cost-${index}`}>
                              Cost Price *
                            </Label>
                            <Input
                              id={`variant-cost-${index}`}
                              type="number"
                              min="0"
                              step="0.01"
                              {...form.register(`variants.${index}.costPrice`, {
                                valueAsNumber: true,
                              })}
                              disabled={variantLocked}
                            />
                            {variantErrors?.costPrice?.message && (
                              <p className="text-xs text-destructive">
                                {variantErrors.costPrice.message}
                              </p>
                            )}
                          </div>

                          <div className="space-y-1.5">
                            <Label htmlFor={`variant-price-${index}`}>
                              Selling Price *
                            </Label>
                            <Input
                              id={`variant-price-${index}`}
                              type="number"
                              min="0"
                              step="0.01"
                              {...form.register(
                                `variants.${index}.sellingPrice`,
                                { valueAsNumber: true },
                              )}
                              disabled={variantLocked}
                            />
                            {variantErrors?.sellingPrice?.message && (
                              <p className="text-xs text-destructive">
                                {variantErrors.sellingPrice.message}
                              </p>
                            )}
                          </div>
                        </div>

                        <Controller
                          control={form.control}
                          name={`variants.${index}.isActive`}
                          render={({ field }) => (
                            <div className="flex items-center gap-2">
                              <Checkbox
                                id={`variant-active-${index}`}
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                disabled={variantLocked}
                              />
                              <Label htmlFor={`variant-active-${index}`}>
                                Active variant
                              </Label>
                            </div>
                          )}
                        />
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* Category & Brand */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Category</Label>
              <Controller
                control={form.control}
                name="categoryId"
                render={({ field }) => (
                  <NameSelect
                    value={field.value}
                    onChange={field.onChange}
                    options={categories}
                    placeholder="Select category"
                    loadingText="Loading..."
                    isLoading={isLoadingCategories}
                    disabled={isFormLocked || !canReadCategories}
                  />
                )}
              />
            </div>
            <div className="space-y-2">
              <Label>Brand</Label>
              <Controller
                control={form.control}
                name="brandId"
                render={({ field }) => (
                  <NameSelect
                    value={field.value}
                    onChange={field.onChange}
                    options={brands}
                    placeholder="Select brand"
                    loadingText="Loading..."
                    isLoading={isLoadingBrands}
                    disabled={isFormLocked || !canReadBrands}
                  />
                )}
              />
            </div>
          </div>

          {/* Active Checkbox */}
          <div className="flex w-[150px] items-center gap-3 rounded-lg p-3 shadow-sm">
            <Controller
              control={form.control}
              name="isActive"
              render={({ field }) => (
                <Checkbox
                  id="isActive"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  disabled={isFormLocked}
                />
              )}
            />
            <Label htmlFor="isActive" className="cursor-pointer">
              Active Product
            </Label>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Enter product description..."
              rows={3}
              {...form.register("description")}
              disabled={isFormLocked}
            />
          </div>

          {error && (
            <div className="rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </div>
          )}

          {/* Footer Buttons */}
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
              className={"dark:text-white bg-blue-600 hover:bg-blue-500"}
              type="submit"
              disabled={isSubmitDisabled}
            >
              {isEdit ? (
                <Pencil className="mr-2 h-4 w-4" />
              ) : (
                <Plus className="mr-2 h-4 w-4" />
              )}
              {isEdit ? "Update Product" : "Create Product"}
            </Button>
          </div>
        </form>
      </DialogContent>

      <AlertDialog
        open={removeVariantIndex !== null}
        onOpenChange={(open) => {
          if (!open) setRemoveVariantIndex(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove this variant?</AlertDialogTitle>
            <AlertDialogDescription>
              This change is saved when you update the product. Variants
              referenced by serial numbers or inventory batches cannot be
              removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setRemoveVariantIndex(null)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                if (removeVariantIndex !== null) {
                  removeVariant(removeVariantIndex);
                }
                setRemoveVariantIndex(null);
              }}
            >
              Remove variant
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Dialog>
  );
}
