"use server";

import { revalidatePath } from "next/cache";

import { requireVendor, requireVerifiedVendor } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { uniqueSlug } from "@/lib/slug";
import { uploadFile, UploadError } from "@/lib/storage";
import { productSchema, vendorProfileSchema } from "@/lib/validations/product";

type Result<T = undefined> =
  | { ok: true; data?: T }
  | { ok: false; error: string };

const NOT_FOUND = "Product not found.";

/** Product changes ripple into the overview, product list and analytics. */
function revalidateVendorViews() {
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/products");
  revalidatePath("/dashboard/analytics");
}

/**
 * Every action re-derives the vendor from the session and checks ownership
 * against the database. Client-supplied ids are never trusted.
 */

async function resolveSlug(
  requested: string | undefined,
  name: string,
  excludeId?: string,
): Promise<string> {
  const base = requested?.trim() || name;
  return uniqueSlug(base, async (candidate) => {
    const existing = await db.product.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });
    return existing !== null && existing.id !== excludeId;
  });
}

export async function createProductAction(
  values: unknown,
): Promise<Result<{ id: string }>> {
  const { profile } = await requireVerifiedVendor();

  const parsed = productSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, error: "Please fix the highlighted fields." };
  }
  const data = parsed.data;
  const slug = await resolveSlug(data.slug || undefined, data.name);

  // New products always start PENDING_APPROVAL — vendors can't self-approve.
  const product = await db.product.create({
    data: {
      vendorId: profile.id,
      categoryId: data.categoryId,
      name: data.name.trim(),
      slug,
      description: data.description.trim(),
      priceNPR: data.priceNPR,
      stock: data.stock,
      unit: data.unit?.trim() || null,
      imageUrls: data.imageUrls,
      status: "PENDING_APPROVAL",
    },
  });

  revalidateVendorViews();
  revalidatePath("/admin/products");
  return { ok: true, data: { id: product.id } };
}

export async function updateProductAction(
  productId: string,
  values: unknown,
): Promise<Result> {
  const { profile } = await requireVerifiedVendor();

  const existing = await db.product.findUnique({
    where: { id: productId },
    select: { id: true, vendorId: true, status: true },
  });
  if (!existing || existing.vendorId !== profile.id) {
    return { ok: false, error: NOT_FOUND };
  }

  const parsed = productSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, error: "Please fix the highlighted fields." };
  }
  const data = parsed.data;
  const slug = await resolveSlug(data.slug || undefined, data.name, existing.id);

  // Editing a rejected product re-queues it; an approved product stays
  // approved unless the admin re-reviews (kept simple: edits re-queue).
  const nextStatus =
    existing.status === "REJECTED" ? "PENDING_APPROVAL" : existing.status;

  await db.product.update({
    where: { id: existing.id },
    data: {
      categoryId: data.categoryId,
      name: data.name.trim(),
      slug,
      description: data.description.trim(),
      priceNPR: data.priceNPR,
      stock: data.stock,
      unit: data.unit?.trim() || null,
      imageUrls: data.imageUrls,
      status: nextStatus,
      ...(existing.status === "REJECTED" ? { rejectionReason: null } : {}),
    },
  });

  revalidateVendorViews();
  revalidatePath("/admin/products");
  return { ok: true };
}

export async function deleteProductAction(productId: string): Promise<Result> {
  const { profile } = await requireVendor();

  const existing = await db.product.findUnique({
    where: { id: productId },
    select: { id: true, vendorId: true, _count: { select: { orderItems: true } } },
  });
  if (!existing || existing.vendorId !== profile.id) {
    return { ok: false, error: NOT_FOUND };
  }
  if (existing._count.orderItems > 0) {
    return {
      ok: false,
      error: "This product is part of an order and can't be deleted.",
    };
  }

  await db.product.delete({ where: { id: existing.id } });
  revalidateVendorViews();
  revalidatePath("/admin/products");
  return { ok: true };
}

export async function uploadImageAction(
  formData: FormData,
): Promise<Result<{ url: string }>> {
  await requireVendor();

  const file = formData.get("file");
  const kind = formData.get("kind");
  if (!(file instanceof File)) {
    return { ok: false, error: "No file received." };
  }
  const dir = kind === "logo" ? "logos" : "products";

  try {
    const { url } = await uploadFile(file, dir);
    return { ok: true, data: { url } };
  } catch (error) {
    if (error instanceof UploadError) {
      return { ok: false, error: error.message };
    }
    console.error("Upload failed:", error);
    return { ok: false, error: "Upload failed — try again." };
  }
}

export async function updateVendorProfileAction(
  values: unknown,
): Promise<Result> {
  const { profile } = await requireVendor();

  const parsed = vendorProfileSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, error: "Please fix the highlighted fields." };
  }
  const data = parsed.data;

  await db.vendorProfile.update({
    where: { id: profile.id },
    data: {
      shopName: data.shopName.trim(),
      description: data.description?.trim() ?? "",
      phone: data.phone?.trim() || null,
      logoUrl: data.logoUrl?.trim() || null,
      province: data.province ?? null,
      district: data.district?.trim() || null,
      municipality: data.municipality?.trim() || null,
      wardNo: data.wardNo ?? null,
      tole: data.tole?.trim() || null,
    },
  });

  revalidatePath("/dashboard/profile");
  return { ok: true };
}
