"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, Home, Briefcase, Loader2, Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/toast";

export type AddressLabel = "Home" | "Work" | "Other";

export interface AddressFormValues {
  id?: string;
  label: AddressLabel;
  fullName: string;
  phone: string;
  street: string;
  apartment?: string;
  city: string;
  province: string;
  postalCode?: string;
  isDefault: boolean;
}

interface AddressFormProps {
  initialValues?: Partial<AddressFormValues>;
  onSubmit?: (values: AddressFormValues) => Promise<void> | void;
  onCancel?: () => void;
  isSubmitting?: boolean;
}

const EASE_60FPS = [0.16, 1, 0.3, 1] as const;

const LABEL_OPTIONS: { value: AddressLabel; icon: React.ElementType }[] = [
  { value: "Home", icon: Home },
  { value: "Work", icon: Briefcase },
  { value: "Other", icon: MapPin },
];

export function AddressForm({
  initialValues,
  onSubmit,
  onCancel,
  isSubmitting = false,
}: AddressFormProps) {
  const isEditing = Boolean(initialValues?.id);

  const [values, setValues] = React.useState<AddressFormValues>({
    id: initialValues?.id,
    label: initialValues?.label ?? "Home",
    fullName: initialValues?.fullName ?? "",
    phone: initialValues?.phone ?? "",
    street: initialValues?.street ?? "",
    apartment: initialValues?.apartment ?? "",
    city: initialValues?.city ?? "Phnom Penh",
    province: initialValues?.province ?? "",
    postalCode: initialValues?.postalCode ?? "",
    isDefault: initialValues?.isDefault ?? false,
  });

  const [errors, setErrors] = React.useState<
    Partial<Record<keyof AddressFormValues, string>>
  >({});

  const updateField = <K extends keyof AddressFormValues>(
    key: K,
    value: AddressFormValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const validate = () => {
    const nextErrors: Partial<Record<keyof AddressFormValues, string>> = {};

    if (!values.fullName.trim()) {
      nextErrors.fullName = "Full name is required.";
    }
    if (!values.phone.trim()) {
      nextErrors.phone = "Phone number is required.";
    }
    if (!values.street.trim()) {
      nextErrors.street = "Street address is required.";
    }
    if (!values.city.trim()) {
      nextErrors.city = "City / District is required.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      toast.add({
        title: "Missing required fields",
        description: "Please fill in all highlighted fields.",
        type: "error",
      });
      return;
    }

    await onSubmit?.({
      ...values,
      fullName: values.fullName.trim(),
      phone: values.phone.trim(),
      street: values.street.trim(),
      apartment: values.apartment?.trim() || "",
      city: values.city.trim(),
      province: values.province.trim(),
      postalCode: values.postalCode?.trim() || "",
    });
  };

  return (
    <motion.form
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: EASE_60FPS }}
      className="space-y-5 rounded-2xl border bg-card p-5 sm:p-6 will-change-transform"
    >
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, delay: 0.04, ease: EASE_60FPS }}
        className="flex items-center gap-2.5 border-b pb-4 will-change-transform"
      >
        <motion.div
          whileHover={{ scale: 1.06 }}
          transition={{ duration: 0.16, ease: EASE_60FPS }}
          className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary will-change-transform"
        >
          <MapPin className="size-4" />
        </motion.div>
        <div>
          <h2 className="text-base font-semibold tracking-tight">
            {isEditing ? "Edit address" : "Add new address"}
          </h2>
          <p className="text-xs text-muted-foreground">
            Used for faster checkout and delivery updates.
          </p>
        </div>
      </motion.div>

      {/* Address Label Selector */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, delay: 0.08, ease: EASE_60FPS }}
        className="space-y-2 will-change-transform"
      >
        <Label className="text-xs font-medium text-muted-foreground">
          Address label
        </Label>
        <div className="flex flex-wrap gap-2">
          {LABEL_OPTIONS.map(({ value, icon: Icon }) => {
            const active = values.label === value;
            return (
              <motion.button
                key={value}
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.96 }}
                transition={{ duration: 0.14, ease: EASE_60FPS }}
                onClick={() => updateField("label", value)}
                className={`relative inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors will-change-transform ${
                  active
                    ? "border-primary/50 text-primary"
                    : "border-border bg-background text-muted-foreground hover:bg-accent hover:text-foreground"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="address-label-active-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-full bg-primary/10"
                  />
                )}
                <Icon className="relative size-3.5" />
                <span className="relative">{value}</span>
              </motion.button>
            );
          })}
        </div>
      </motion.div>

      {/* Contact Info */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, delay: 0.12, ease: EASE_60FPS }}
        className="grid gap-4 sm:grid-cols-2 will-change-transform"
      >
        <div className="space-y-1.5">
          <Label htmlFor="address-fullName">
            Full name <span className="text-red-500">*</span>
          </Label>
          <Input
            id="address-fullName"
            placeholder="Sokha Chan"
            value={values.fullName}
            onChange={(e) => updateField("fullName", e.target.value)}
            className={`h-11 rounded-xl ${
              errors.fullName ? "border-red-500 focus-visible:ring-red-500" : ""
            }`}
          />
          <AnimatePresence initial={false}>
            {errors.fullName && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: EASE_60FPS }}
                className="text-xs text-red-500"
              >
                {errors.fullName}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="address-phone">
            Phone number <span className="text-red-500">*</span>
          </Label>
          <Input
            id="address-phone"
            type="tel"
            placeholder="012 345 678"
            value={values.phone}
            onChange={(e) => updateField("phone", e.target.value)}
            className={`h-11 rounded-xl ${
              errors.phone ? "border-red-500 focus-visible:ring-red-500" : ""
            }`}
          />
          <AnimatePresence initial={false}>
            {errors.phone && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: EASE_60FPS }}
                className="text-xs text-red-500"
              >
                {errors.phone}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Street & Unit */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, delay: 0.16, ease: EASE_60FPS }}
        className="grid gap-4 sm:grid-cols-3 will-change-transform"
      >
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="address-street">
            Street address <span className="text-red-500">*</span>
          </Label>
          <Input
            id="address-street"
            placeholder="House #12, Street 271"
            value={values.street}
            onChange={(e) => updateField("street", e.target.value)}
            className={`h-11 rounded-xl ${
              errors.street ? "border-red-500 focus-visible:ring-red-500" : ""
            }`}
          />
          <AnimatePresence initial={false}>
            {errors.street && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: EASE_60FPS }}
                className="text-xs text-red-500"
              >
                {errors.street}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="address-apartment">Apt / Floor (optional)</Label>
          <Input
            id="address-apartment"
            placeholder="Floor 2, Unit B"
            value={values.apartment}
            onChange={(e) => updateField("apartment", e.target.value)}
            className="h-11 rounded-xl"
          />
        </div>
      </motion.div>

      {/* City / Province / Postal Code */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, delay: 0.2, ease: EASE_60FPS }}
        className="grid gap-4 sm:grid-cols-3 will-change-transform"
      >
        <div className="space-y-1.5">
          <Label htmlFor="address-city">
            City / Khan <span className="text-red-500">*</span>
          </Label>
          <Input
            id="address-city"
            placeholder="Phnom Penh"
            value={values.city}
            onChange={(e) => updateField("city", e.target.value)}
            className={`h-11 rounded-xl ${
              errors.city ? "border-red-500 focus-visible:ring-red-500" : ""
            }`}
          />
          <AnimatePresence initial={false}>
            {errors.city && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: EASE_60FPS }}
                className="text-xs text-red-500"
              >
                {errors.city}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="address-province">Sangkat / Province</Label>
          <Input
            id="address-province"
            placeholder="Toul Kork"
            value={values.province}
            onChange={(e) => updateField("province", e.target.value)}
            className="h-11 rounded-xl"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="address-postal">Postal code</Label>
          <Input
            id="address-postal"
            placeholder="12150"
            value={values.postalCode}
            onChange={(e) => updateField("postalCode", e.target.value)}
            className="h-11 rounded-xl"
          />
        </div>
      </motion.div>

      {/* Default Toggle */}
      <motion.button
        type="button"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, delay: 0.24, ease: EASE_60FPS }}
        whileTap={{ scale: 0.99 }}
        onClick={() => updateField("isDefault", !values.isDefault)}
        className="flex w-full items-center justify-between rounded-xl border bg-background px-4 py-3 text-left transition-colors hover:bg-accent/50 will-change-transform"
      >
        <div>
          <p className="text-sm font-medium">Set as default address</p>
          <p className="text-xs text-muted-foreground">
            Automatically selected during checkout.
          </p>
        </div>
        <span
          className={`flex size-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
            values.isDefault
              ? "border-primary bg-primary text-primary-foreground"
              : "border-muted-foreground/40 bg-background"
          }`}
        >
          <AnimatePresence initial={false}>
            {values.isDefault && (
              <motion.span
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.4, opacity: 0 }}
                transition={{ duration: 0.16, ease: EASE_60FPS }}
                className="flex items-center justify-center"
              >
                <Check className="size-3.5 stroke-[3]" />
              </motion.span>
            )}
          </AnimatePresence>
        </span>
      </motion.button>

      {/* Actions */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, delay: 0.28, ease: EASE_60FPS }}
        className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end will-change-transform"
      >
        {onCancel && (
          <motion.div
            whileTap={{ scale: 0.96 }}
            className="will-change-transform"
          >
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isSubmitting}
              className="h-10 w-full rounded-xl px-5 sm:w-auto"
            >
              Cancel
            </Button>
          </motion.div>
        )}
        <motion.div
          whileTap={{ scale: 0.96 }}
          className="will-change-transform"
        >
          <Button
            type="submit"
            disabled={isSubmitting}
            className="h-10 w-full rounded-xl px-6 sm:w-auto"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" />
                Saving...
              </>
            ) : isEditing ? (
              "Save changes"
            ) : (
              "Save address"
            )}
          </Button>
        </motion.div>
      </motion.div>
    </motion.form>
  );
}
