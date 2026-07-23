import { z } from "zod";

import { NEPAL_MOBILE_REGEX, NEPAL_PROVINCES } from "@/lib/nepal";

export const loginSchema = z.object({
  email: z.email("Enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters.")
  .max(72, "Password must be at most 72 characters.") // bcrypt input limit
  .regex(/[a-z]/, "Password must contain a lowercase letter.")
  .regex(/[A-Z]/, "Password must contain an uppercase letter.")
  .regex(/[0-9]/, "Password must contain a number.");

export const nepaliPhoneSchema = z
  .string()
  .trim()
  .regex(NEPAL_MOBILE_REGEX, "Enter a valid Nepali mobile (98XXXXXXXX, +977 optional).");

/** Vendor self-registration: account + shop + Nepali address. */
export const registerSchema = z
  .object({
    // Account
    name: z.string().min(2, "Enter your full name.").max(100),
    email: z.email("Enter a valid email address."),
    phone: nepaliPhoneSchema,
    password: passwordSchema,
    confirmPassword: z.string(),
    // Shop
    shopName: z.string().min(2, "Enter your shop name.").max(120),
    description: z.string().max(2000).optional().or(z.literal("")),
    // Address
    province: z.enum(NEPAL_PROVINCES, "Pick your province."),
    district: z.string().min(1, "Pick your district."),
    municipality: z.string().min(2, "Enter your municipality.").max(120),
    wardNo: z.coerce
      .number<number>()
      .int()
      .min(1, "Ward number is between 1 and 35.")
      .max(35, "Ward number is between 1 and 35."),
    tole: z.string().max(120).optional().or(z.literal("")),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export type RegisterInput = z.infer<typeof registerSchema>;
