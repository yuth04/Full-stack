"use client";

import * as React from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ImagePlus, Pencil, Plus, X } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  useCreateCategory,
  useUpdateCategory,
} from "../hooks/useCategoryMutations";
import { categorySchema, type CategoryFormValues } from "../schemas/category";
import type { Category, CategoryFormInput } from "../types/category.type";
import { buildImageUrl } from "@/lib/image";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category: Category | null;
  onSubmittingChange?: (state: { pending: boolean; isEdit: boolean }) => void;
}

export function CategoryFormDialog({
  open,
  onOpenChange,
  category,
  onSubmittingChange,
}: Props) {
  const isEdit = Boolean(category?.id);
  const createMutation = useCreateCategory();
  const updateMutation = useUpdateCategory();
  const isPending = createMutation.isPending || updateMutation.isPending;
  const [error, setError] = React.useState("");
  const [logoFile, setLogoFile] = React.useState<File | null>(null);
  const [preview, setPreview] = React.useState<string | null>(null);

  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: category?.name ?? "",
      description: category?.description ?? "",
      isActive: category?.isActive ?? true,
    },
  });

  const notifyPending = React.useCallback(
    (pending: boolean) => {
      onSubmittingChange?.({ pending, isEdit });
    },
    [onSubmittingChange, isEdit],
  );

  React.useEffect(() => {
    if (!open) return;

    setError("");
    setLogoFile(null);
    setPreview(null);
    form.reset({
      name: category?.name ?? "",
      description: category?.description ?? "",
      isActive: category?.isActive ?? true,
    });
  }, [open, category, form]);

  React.useEffect(() => {
    if (!preview) return;
    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  const nameValue = form.watch("name") ?? "";
  const hasRequiredInput = nameValue.trim().length > 0;
  const hasChanges = form.formState.isDirty || Boolean(logoFile);
  const isSubmitDisabled =
    isPending || !hasRequiredInput || (isEdit && !hasChanges);

  const handleLogoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Select an image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Category logo must be 5 MB or smaller.");
      return;
    }
    setError("");
    setLogoFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const onInvalid = (errors: typeof form.formState.errors) => {
    const message =
      errors.name?.message ||
      errors.description?.message ||
      "Please check the highlighted fields before saving.";
    setError(String(message));
  };

  const onSubmit = (values: CategoryFormValues) => {
    setError("");
    const data: CategoryFormInput = {
      name: values.name.trim(),
      description: values.description.trim() || null,
      isActive: values.isActive,
      logo: logoFile ?? undefined,
    };

    // Close immediately on valid submit; page-level useIsMutating drives the overlay
    setLogoFile(null);
    setPreview(null);
    notifyPending(true);
    onOpenChange(false);

    const onSuccess = () => notifyPending(false);
    const onError = (mutationError: Error) => {
      notifyPending(false);
      setError(mutationError.message || "Could not save this category.");
    };

    if (category?.id) {
      updateMutation.mutate({ id: category.id, data }, { onSuccess, onError });
    } else {
      createMutation.mutate(data, { onSuccess, onError });
    }
  };

  const logoUrl = preview || buildImageUrl(category?.logo);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[520px]">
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
                {isEdit ? "Edit category" : "Add category"}
              </DialogTitle>
              <DialogDescription>
                {isEdit
                  ? "Update the category details or deactivate it."
                  : "Add a category to organize your products."}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form
          onSubmit={form.handleSubmit(onSubmit, onInvalid)}
          className="space-y-5"
        >
          <div className="space-y-2">
            <Label>Category logo</Label>
            <div className="flex items-center gap-4">
              <div className="relative flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-muted">
                {logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={logoUrl}
                    alt={`${category?.name ?? "Category"} logo preview`}
                    className="h-full w-full object-contain p-2"
                  />
                ) : (
                  <ImagePlus className="size-8 text-muted-foreground" />
                )}
                {preview && (
                  <button
                    type="button"
                    onClick={() => {
                      setLogoFile(null);
                      setPreview(null);
                    }}
                    disabled={isPending}
                    aria-label="Remove selected logo"
                    className="absolute right-1 top-1 rounded-full bg-black/70 p-1.5 text-white hover:bg-black disabled:opacity-50"
                  >
                    <X className="size-3" />
                  </button>
                )}
              </div>
              <div className="space-y-2">
                <Label
                  htmlFor="category-logo"
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm hover:bg-muted"
                >
                  <ImagePlus className="size-4" />
                  {category?.logo ? "Replace logo" : "Upload logo"}
                </Label>
                <Input
                  id="category-logo"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={isPending}
                  onChange={handleLogoChange}
                />
                <p className="text-xs text-muted-foreground">
                  Image files up to 5 MB. Existing logos are kept unless
                  replaced.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="category-name">Category name *</Label>
            <Input
              id="category-name"
              maxLength={255}
              placeholder="Enter category name"
              disabled={isPending}
              {...form.register("name")}
            />
            {form.formState.errors.name && (
              <p className="text-xs text-destructive">
                {form.formState.errors.name.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="category-description">Description</Label>
            <Textarea
              id="category-description"
              maxLength={255}
              placeholder="Add an optional description"
              disabled={isPending}
              {...form.register("description")}
            />
            {form.formState.errors.description && (
              <p className="text-xs text-destructive">
                {form.formState.errors.description.message}
              </p>
            )}
          </div>

          <Controller
            control={form.control}
            name="isActive"
            render={({ field }) => (
              <div className="flex w-[150px] items-center gap-3 rounded-lg border border-border/60 bg-card p-3 shadow-sm">
                <Checkbox
                  id="category-active"
                  checked={field.value}
                  onCheckedChange={(checked) =>
                    field.onChange(Boolean(checked))
                  }
                  disabled={isPending}
                />
                <Label htmlFor="category-active" className="cursor-pointer">
                  Active
                </Label>
              </div>
            )}
          />

          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitDisabled}>
              {isEdit ? "Save changes" : "Create category"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
