import { z } from "zod";

import { NEPAL_MOBILE_REGEX, NEPAL_PROVINCES } from "@/lib/nepal";

export const createOrderSchema = z.object({
  vendorId: z.string().min(1, "Pick a vendor."),
  customerName: z.string().min(2, "Enter the customer's name.").max(120),
  customerPhone: z
    .string()
    .trim()
    .regex(NEPAL_MOBILE_REGEX, "Enter a valid Nepali mobile."),
  // Drop-off address
  province: z.enum(NEPAL_PROVINCES, "Pick a province."),
  district: z.string().min(1, "Pick a district."),
  municipality: z.string().min(2, "Enter the municipality.").max(120),
  wardNo: z.coerce.number<number>().int().min(1).max(35),
  tole: z.string().max(120).optional().or(z.literal("")),
  addressNote: z.string().max(300).optional().or(z.literal("")),
  paymentType: z.enum(["COD", "ESEWA", "KHALTI"]),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.coerce.number<number>().int().min(1).max(1000),
      }),
    )
    .min(1, "Add at least one product."),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;

export const createRiderSchema = z.object({
  name: z.string().min(2, "Enter the rider's name.").max(120),
  email: z.email("Enter a valid email."),
  phone: z
    .string()
    .trim()
    .regex(NEPAL_MOBILE_REGEX, "Enter a valid Nepali mobile."),
  password: z.string().min(8, "Temporary password must be 8+ characters."),
  vehicleType: z.enum(["MOTORCYCLE", "BICYCLE", "VAN", "TRUCK"]),
});

export type CreateRiderInput = z.infer<typeof createRiderSchema>;

export const categorySchema = z.object({
  name: z.string().min(2, "Enter a category name.").max(80),
});
export type CategoryInput = z.infer<typeof categorySchema>;
