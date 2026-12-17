import { z } from "zod";

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Category name is required.")
    .max(255, "Category name must be 255 characters or fewer."),
  description: z
    .string()
    .max(255, "Description must be 255 characters or fewer."),
  isActive: z.boolean(),
});

export type CategoryFormValues = z.infer<typeof categorySchema>;
