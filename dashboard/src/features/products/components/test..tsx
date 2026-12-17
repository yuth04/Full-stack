"use client";

import * as React from "react";
import {
  Package,
  ImagePlus,
  X,
  Loader2,
  Plus,
  Pencil,
  ChevronDown,
  Check,
} from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";

import {
  useCreateProduct,
  useUpdateProduct,
} from "../hooks/useProductMutations";
import { useProduct } from "../hooks/useProducts"; // <-- Import the single fetch hook
import { useCategories } from "@/features/categories/hooks/useCategory";
import { useBrands } from "@/features/brands/hooks/useBrand";

import type {
  Brand,
  Category,
  Product,
  ProductFormInput,
} from "../types/product";
import { buildImageUrl } from "@/lib/image";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: Product | null;
}

interface FormState {
  productName: string;
  description: string;
  price: string;
  isActive: boolean;
  categoryId: string;
  brandId: string;
  image: File | null;
}

const empty: FormState = {
  productName: "",
  description: "",
  price: "",
  isActive: true,
  categoryId: "",
  brandId: "",
  image: null,
};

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
  value: string;
  onChange: (val: string) => void;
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

  const selectedOption = options.find((item) => String(item.id) === value);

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
              const itemValue = String(item.id);
              const isSelected = itemValue === value;
              return (
                <button
                  key={itemValue}
                  type="button"
                  onClick={() => {
                    onChange(itemValue);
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

export function ProductFormDialog({ open, onOpenChange, product }: Props) {
  const isEdit = Boolean(product?.id);

  // ✅ FIX 1: Use useProduct(id) to fetch single product detail
  const { data: detail } = useProduct(
    open && product?.id ? product.id : undefined,
  );

  const { data: categoriesData, isLoading: isLoadingCategories } =
    useCategories();
  const { data: brandsData, isLoading: isLoadingBrands } = useBrands();

  const categories = React.useMemo(
    () => extractList<Category>(categoriesData),
    [categoriesData],
  );
  const brands = React.useMemo(
    () => extractList<Brand>(brandsData),
    [brandsData],
  );

  // ✅ FIX 2: Set up mutations without passing ID to the hook itself
  const createMut = useCreateProduct();
  const updateMut = useUpdateProduct();
  const isPending = isEdit ? updateMut.isPending : createMut.isPending;

  const [form, setForm] = React.useState<FormState>(empty);
  const [preview, setPreview] = React.useState<string | null>(null);
  const [existingImage, setExistingImage] = React.useState<string | null>(null);
  const [imageRemoved, setImageRemoved] = React.useState(false);
  const [error, setError] = React.useState("");

  const currentProduct = detail?.data ?? product;

  React.useEffect(() => {
    if (!open) return;

    setError("");
    setPreview(null);
    setImageRemoved(false);

    if (!currentProduct) {
      setForm(empty);
      setExistingImage(null);
      return;
    }

    const rawCatId =
      currentProduct.category?.id ?? (currentProduct as any).categoryId;
    const rawBrandId =
      currentProduct.brand?.id ?? (currentProduct as any).brandId;

    setForm({
      productName: currentProduct.productName ?? "",
      description: currentProduct.description ?? "",
      price: String(currentProduct.price ?? ""),
      isActive: currentProduct.isActive ?? true,
      categoryId: rawCatId ? String(rawCatId) : "",
      brandId: rawBrandId ? String(rawBrandId) : "",
      image: null,
    });

    setExistingImage(currentProduct.image ?? null);
  }, [open, currentProduct]);

  React.useEffect(() => {
    if (!form.image) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(form.image);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [form.image]);

  const updateField = <K extends keyof FormState>(
    field: K,
    value: FormState[K],
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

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
    updateField("image", file);
    e.target.value = "";
  };

  const removeImage = () => {
    updateField("image", null);
    setPreview(null);
    setExistingImage(null);
    setImageRemoved(true);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!form.productName.trim()) {
      setError("Product name is required.");
      return;
    }
    if (form.price === "" || Number(form.price) < 0) {
      setError("Please enter a valid price.");
      return;
    }
    const payload: ProductFormInput = {
      productName: form.productName.trim(),
      description: form.description || undefined,
      price: form.price,
      isActive: form.isActive,
      categoryId: form.categoryId || undefined,
      brandId: form.brandId || undefined,
      image: form.image ?? undefined,
    };

    // ✅ FIX 3: Call mutate based on edit/create mode
    const onSuccess = () => onOpenChange(false);
    const onError = (err: Error) =>
      setError(err.message || "Something went wrong.");

    if (isEdit && product?.id) {
      updateMut.mutate(
        { id: product.id, data: payload },
        { onSuccess, onError },
      );
    } else {
      createMut.mutate(payload, { onSuccess, onError });
    }
  };

  const imageUrl =
    preview || (!imageRemoved ? buildImageUrl(existingImage) : null);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* ... All your JSX stays EXACTLY the same ... */}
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

        <form onSubmit={handleSubmit} className="space-y-5 pt-2">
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
                  disabled={isPending}
                  onChange={handleImageChange}
                />
                <p className="text-xs text-muted-foreground">
                  PNG, JPG or WEBP
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="productName">Product Name *</Label>
            <Input
              id="productName"
              placeholder="Enter product name"
              value={form.productName}
              onChange={(e) => updateField("productName", e.target.value)}
              disabled={isPending}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="price">Price *</Label>
              <Input
                id="price"
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                value={form.price}
                onChange={(e) => updateField("price", e.target.value)}
                disabled={isPending}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Category</Label>
              <NameSelect
                value={form.categoryId}
                onChange={(val) => updateField("categoryId", val)}
                options={categories}
                placeholder="Select category"
                loadingText="Loading..."
                isLoading={isLoadingCategories}
                disabled={isPending}
              />
            </div>
            <div className="space-y-2">
              <Label>Brand</Label>
              <NameSelect
                value={form.brandId}
                onChange={(val) => updateField("brandId", val)}
                options={brands}
                placeholder="Select brand"
                loadingText="Loading..."
                isLoading={isLoadingBrands}
                disabled={isPending}
              />
            </div>
          </div>

          <div className="flex w-[150px] items-center gap-3 rounded-lg p-3 shadow-sm">
            <Checkbox
              id="isActive"
              checked={form.isActive}
              onCheckedChange={(checked) =>
                updateField("isActive", checked === true)
              }
              disabled={isPending}
            />
            <Label htmlFor="isActive" className="cursor-pointer">
              Active Product
            </Label>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Enter product description..."
              rows={3}
              value={form.description}
              onChange={(e) => updateField("description", e.target.value)}
              disabled={isPending}
            />
          </div>

          {error && (
            <div className="rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </div>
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
            <Button type="submit" disabled={isPending}>
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  {isEdit ? (
                    <Pencil className="mr-2 h-4 w-4" />
                  ) : (
                    <Plus className="mr-2 h-4 w-4" />
                  )}
                  {isEdit ? "Update Product" : "Create Product"}
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
