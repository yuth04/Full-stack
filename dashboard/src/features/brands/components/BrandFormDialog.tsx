"use client";

import * as React from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ImagePlus, Loader2, Pencil, Plus, X } from "lucide-react";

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
import {
  useCreateBrand,
  useUpdateBrand,
} from "../hooks/useBrandMutations";
import { brandSchema, type BrandFormValues } from "../schemas/brand";
import type { Brand } from "../types/brand";
import { buildImageUrl } from "@/lib/image";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  brand: Brand | null;
}

export function BrandFormDialog({ open, onOpenChange, brand }: Props) {
  const isEdit = Boolean(brand?.id);
  const createMutation = useCreateBrand();
  const updateMutation = useUpdateBrand();
  const isPending = createMutation.isPending || updateMutation.isPending;
  const [logoFile, setLogoFile] = React.useState<File | null>(null);
  const [preview, setPreview] = React.useState<string | null>(null);
  const [error, setError] = React.useState("");
  const isFormLocked = isPending;

  const form = useForm<BrandFormValues>({
    resolver: zodResolver(brandSchema),
    defaultValues: {
      name: brand?.name ?? "",
      isActive: brand?.isActive ?? true,
    },
  });

  React.useEffect(() => {
    if (!preview) return;
    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  const handleLogoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    event.target.value = "";

    if (!file.type.startsWith("image/")) {
      setError("Select an image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Brand logo must be 5 MB or smaller.");
      return;
    }

    setError("");
    setLogoFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const onSubmit = (values: BrandFormValues) => {
    setError("");
    const data = {
      name: values.name.trim(),
      isActive: values.isActive,
      logo: logoFile ?? undefined,
    };
    const onSuccess = () => onOpenChange(false);
    const onError = (mutationError: Error) =>
      setError(mutationError.message || "Could not save this brand.");

    if (brand?.id) {
      updateMutation.mutate(
        { id: brand.id, data },
        { onSuccess, onError },
      );
    } else {
      createMutation.mutate(data, { onSuccess, onError });
    }
  };

  const logoUrl = preview || buildImageUrl(brand?.logo);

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
                {isEdit ? "Edit brand" : "Add brand"}
              </DialogTitle>
              <DialogDescription>
                {isEdit
                  ? "Update the brand name, logo, or status."
                  : "Add a brand to your product catalog."}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          <div className="space-y-2">
            <Label>Brand logo</Label>
            <div className="flex items-center gap-4">
              <div className="relative flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-muted">
                {logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={logoUrl}
                    alt={`${brand?.name ?? "Brand"} logo preview`}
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
                    disabled={isFormLocked}
                    aria-label="Remove selected logo"
                    className="absolute right-1 top-1 rounded-full bg-black/70 p-1.5 text-white hover:bg-black disabled:opacity-50"
                  >
                    <X className="size-3" />
                  </button>
                )}
              </div>
              <div className="space-y-2">
                <Label
                  htmlFor="brand-logo"
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm hover:bg-muted"
                >
                  <ImagePlus className="size-4" />
                  {brand?.logo ? "Replace logo" : "Upload logo"}
                </Label>
                <Input
                  id="brand-logo"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={isFormLocked}
                  onChange={handleLogoChange}
                />
                <p className="text-xs text-muted-foreground">
                  Image files up to 5 MB. Existing logos are kept unless replaced.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="brand-name">Brand name *</Label>
            <Input
              id="brand-name"
              maxLength={255}
              placeholder="Enter brand name"
              disabled={isFormLocked}
              {...form.register("name")}
            />
            {form.formState.errors.name && (
              <p className="text-xs text-destructive">
                {form.formState.errors.name.message}
              </p>
            )}
          </div>

          <Controller
            control={form.control}
            name="isActive"
            render={({ field }) => (
              <div className="flex items-center gap-2">
                <Checkbox
                  id="brand-active"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  disabled={isFormLocked}
                />
                <Label htmlFor="brand-active">Active</Label>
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
            <Button type="submit" disabled={isFormLocked}>
              {isPending ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Saving...
                </>
              ) : isEdit ? (
                "Save changes"
              ) : (
                "Create brand"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
