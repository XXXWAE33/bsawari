import { z } from "zod";

import { NEPAL_MOBILE_REGEX, NEPAL_PROVINCES } from "@/lib/nepal";

export const productSchema = z.object({
  name: z.string().min(3, "Name needs at least 3 characters.").max(140),
  slug: z
    .string()
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Lowercase letters, numbers and hyphens only.")
    .optional()
    .or(z.literal("")),
  description: z
    .string()
    .min(20, "Describe the product — at least 20 characters.")
    .max(5000),
  categoryId: z.string().min(1, "Pick a category."),
  priceNPR: z.coerce
    .number<number>()
    .int("Price is in whole rupees.")
    .positive("Price must be greater than zero.")
    .max(99_999_999, "Price is too large."),
  stock: z.coerce
    .number<number>()
    .int("Stock must be a whole number.")
    .min(0, "Stock can't be negative.")
    .max(1_000_000),
  unit: z.string().max(40).optional().or(z.literal("")),
  imageUrls: z.array(z.string().min(1)).max(6, "Up to 6 images per product."),
});

export type ProductInput = z.infer<typeof productSchema>;

export const vendorProfileSchema = z.object({
  shopName: z.string().min(2, "Enter your shop name.").max(120),
  description: z.string().max(2000).optional().or(z.literal("")),
  phone: z
    .string()
    .trim()
    .regex(NEPAL_MOBILE_REGEX, "Enter a valid Nepali mobile.")
    .optional()
    .or(z.literal("")),
  logoUrl: z.string().max(500).optional().or(z.literal("")),
  province: z.enum(NEPAL_PROVINCES, "Pick your province.").optional(),
  district: z.string().max(80).optional().or(z.literal("")),
  municipality: z.string().max(120).optional().or(z.literal("")),
  wardNo: z.coerce
    .number<number>()
    .int()
    .min(1)
    .max(35)
    .optional(),
  tole: z.string().max(120).optional().or(z.literal("")),
});

export type VendorProfileInput = z.infer<typeof vendorProfileSchema>;
