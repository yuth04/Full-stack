import { z } from "zod";

const productVariantSchema = z.object({
  id: z.number().int().positive().optional(),
  variantName: z
    .string()
    .trim()
    .min(1, "Variant name is required")
    .max(150, "Variant name must be 150 characters or fewer"),
  sku: z
    .string()
    .trim()
    .max(100, "SKU must be 100 characters or fewer")
    .optional(),
  costPrice: z.number().min(0, "Cost price must be 0 or more"),
  sellingPrice: z.number().min(0, "Selling price must be 0 or more"),
  isActive: z.boolean(),
});

export const productSchemas = z.object({
  productName: z.string().min(1, "Product name is required"),
  description: z.string().optional(),
  price: z.number().min(0, "Price must be 0 or more"),
  isActive: z.boolean(),
  categoryId: z.number().optional(),
  brandId: z.number().optional(),
  image: z.any().optional(),
  variants: z.array(productVariantSchema).default([]),
});
export type ProductFormValues = z.infer<typeof productSchemas>;
export type ProductFormInputValues = z.input<typeof productSchemas>;
