import { z } from "zod";

export const brandSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Brand name is required.")
    .max(255, "Brand name must be 255 characters or fewer."),
  isActive: z.boolean(),
});

export type BrandFormValues = z.infer<typeof brandSchema>;
