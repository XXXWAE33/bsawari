"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";

import { requireAdmin } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { generateOrderNo } from "@/lib/orders/lifecycle";
import { canTransition } from "@/lib/orders/lifecycle";
import { recordStatusChange } from "@/lib/orders/transition";
import { geocodeAddress } from "@/lib/maps/geocode";
import { slugify, uniqueSlug } from "@/lib/slug";
import type { OrderStatus } from "@/generated/prisma/enums";
import {
  categorySchema,
  createOrderSchema,
  createRiderSchema,
} from "@/lib/validations/order";

type Result<T = undefined> =
  | { ok: true; data?: T }
  | { ok: false; error: string };

// ── Product approvals ───────────────────────────────────────────────────────

export async function approveProductAction(productId: string): Promise<Result> {
  await requireAdmin();
  const product = await db.product.findUnique({
    where: { id: productId },
    select: { id: true },
  });
  if (!product) return { ok: false, error: "Product not found." };

  await db.product.update({
    where: { id: productId },
    data: { status: "APPROVED", rejectionReason: null },
  });
  revalidatePath("/admin/products");
  revalidatePath("/dashboard/products");
  return { ok: true };
}

export async function rejectProductAction(
  productId: string,
  reason: string,
): Promise<Result> {
  await requireAdmin();
  const trimmed = reason.trim();
  if (trimmed.length < 5) {
    return { ok: false, error: "Give the vendor a reason (5+ characters)." };
  }
  const product = await db.product.findUnique({
    where: { id: productId },
    select: { id: true },
  });
  if (!product) return { ok: false, error: "Product not found." };

  await db.product.update({
    where: { id: productId },
    data: { status: "REJECTED", rejectionReason: trimmed },
  });
  revalidatePath("/admin/products");
  revalidatePath("/dashboard/products");
  return { ok: true };
}

// ── Orders ──────────────────────────────────────────────────────────────────

export async function createOrderAction(
  values: unknown,
): Promise<Result<{ orderId: string }>> {
  const session = await requireAdmin();

  const parsed = createOrderSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, error: "Please fix the highlighted fields." };
  }
  const data = parsed.data;

  // Validate vendor + that every product belongs to that vendor and is approved.
  const vendor = await db.vendorProfile.findUnique({
    where: { id: data.vendorId },
  });
  if (!vendor) return { ok: false, error: "Vendor not found." };

  const productIds = data.items.map((i) => i.productId);
  const products = await db.product.findMany({
    where: { id: { in: productIds }, vendorId: data.vendorId, status: "APPROVED" },
  });
  if (products.length !== new Set(productIds).size) {
    return {
      ok: false,
      error: "All items must be approved products from the chosen vendor.",
    };
  }
  const priceById = new Map(products.map((p) => [p.id, p.priceNPR]));

  const items = data.items.map((i) => ({
    productId: i.productId,
    quantity: i.quantity,
    unitPriceNPR: priceById.get(i.productId)!,
  }));
  const amountNPR = items.reduce((s, i) => s + i.quantity * i.unitPriceNPR, 0);

  const orderNo = await uniqueOrderNo();

  // Geocode the drop-off so the rider/admin maps have coordinates. Tolerates
  // a null result (no API key, or unresolved address).
  const dropCoords = await geocodeAddress({
    tole: data.tole,
    municipality: data.municipality,
    district: data.district,
    province: data.province,
  });

  const order = await db.order.create({
    data: {
      orderNo,
      vendorId: data.vendorId,
      createdById: session.user.id,
      customerName: data.customerName.trim(),
      customerPhone: data.customerPhone.trim(),
      province: data.province,
      district: data.district,
      municipality: data.municipality.trim(),
      wardNo: data.wardNo,
      tole: data.tole?.trim() || null,
      addressNote: data.addressNote?.trim() || null,
      // Pickup is the vendor's shop location; drop-off is geocoded above.
      pickupLat: vendor.pickupLat,
      pickupLng: vendor.pickupLng,
      dropLat: dropCoords?.lat ?? null,
      dropLng: dropCoords?.lng ?? null,
      paymentType: data.paymentType,
      amountNPR,
      status: "ORDERED",
      items: { create: items },
      events: {
        create: {
          status: "ORDERED",
          changedById: session.user.id,
          note: `Order created — ${data.paymentType} Rs. ${amountNPR.toLocaleString("en-IN")}`,
        },
      },
    },
  });

  revalidatePath("/admin/orders");
  revalidatePath("/dashboard/orders");
  revalidatePath("/dashboard");
  return { ok: true, data: { orderId: order.id } };
}

async function uniqueOrderNo(): Promise<string> {
  for (let attempt = 0; attempt < 10; attempt++) {
    const candidate = generateOrderNo();
    const existing = await db.order.findUnique({
      where: { orderNo: candidate },
      select: { id: true },
    });
    if (!existing) return candidate;
  }
  return `${generateOrderNo()}-${Date.now().toString(36).slice(-3).toUpperCase()}`;
}

export async function assignRiderAction(
  orderId: string,
  riderId: string,
): Promise<Result> {
  const session = await requireAdmin();

  const [order, rider] = await Promise.all([
    db.order.findUnique({ where: { id: orderId }, include: { assignment: true } }),
    db.riderProfile.findUnique({
      where: { id: riderId },
      include: { user: { select: { name: true } } },
    }),
  ]);
  if (!order) return { ok: false, error: "Order not found." };
  if (!rider) return { ok: false, error: "Rider not found." };

  // Allowed from ORDERED (first assign) or FAILED/RETURNED (reassign).
  if (!["ORDERED", "FAILED", "RETURNED"].includes(order.status)) {
    return { ok: false, error: "This order can't be assigned in its current state." };
  }

  await db.$transaction(async (tx) => {
    await tx.assignment.upsert({
      where: { orderId },
      update: { riderId, assignedAt: new Date(), acceptedAt: null },
      create: { orderId, riderId },
    });
  });

  await recordStatusChange({
    orderId,
    status: "ASSIGNED",
    changedById: session.user.id,
    changedByName: session.user.name ?? "Admin",
    note: `Assigned to ${rider.user.name}`,
  });

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/dashboard/orders");
  revalidatePath("/rider");
  return { ok: true };
}

export async function updateOrderStatusAction(
  orderId: string,
  nextStatus: OrderStatus,
  note?: string,
): Promise<Result> {
  const session = await requireAdmin();

  const order = await db.order.findUnique({
    where: { id: orderId },
    select: { status: true },
  });
  if (!order) return { ok: false, error: "Order not found." };

  if (!canTransition(order.status, nextStatus, "ADMIN")) {
    return { ok: false, error: "That status change isn't allowed." };
  }

  await recordStatusChange({
    orderId,
    status: nextStatus,
    changedById: session.user.id,
    changedByName: session.user.name ?? "Admin",
    note: note?.trim() || null,
  });

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/dashboard/orders");
  return { ok: true };
}

// ── Vendor management ───────────────────────────────────────────────────────

export async function verifyVendorAction(vendorId: string): Promise<Result> {
  await requireAdmin();
  const vendor = await db.vendorProfile.findUnique({
    where: { id: vendorId },
    select: { userId: true },
  });
  if (!vendor) return { ok: false, error: "Vendor not found." };

  await db.$transaction([
    db.vendorProfile.update({ where: { id: vendorId }, data: { isVerified: true } }),
    db.user.update({ where: { id: vendor.userId }, data: { status: "ACTIVE" } }),
  ]);
  revalidatePath("/admin/vendors");
  revalidatePath("/admin");
  return { ok: true };
}

export async function setVendorSuspendedAction(
  vendorId: string,
  suspended: boolean,
): Promise<Result> {
  await requireAdmin();
  const vendor = await db.vendorProfile.findUnique({
    where: { id: vendorId },
    select: { userId: true, isVerified: true },
  });
  if (!vendor) return { ok: false, error: "Vendor not found." };

  await db.user.update({
    where: { id: vendor.userId },
    data: { status: suspended ? "SUSPENDED" : vendor.isVerified ? "ACTIVE" : "PENDING" },
  });
  revalidatePath("/admin/vendors");
  return { ok: true };
}

// ── Rider management ────────────────────────────────────────────────────────

export async function createRiderAction(values: unknown): Promise<Result> {
  await requireAdmin();
  const parsed = createRiderSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, error: "Please fix the highlighted fields." };
  }
  const data = parsed.data;
  const email = data.email.toLowerCase().trim();

  const existing = await db.user.findUnique({ where: { email } });
  if (existing) return { ok: false, error: "That email is already registered." };

  const passwordHash = await bcrypt.hash(data.password, 12);
  await db.user.create({
    data: {
      name: data.name.trim(),
      email,
      phone: data.phone.trim(),
      passwordHash,
      role: "RIDER",
      status: "ACTIVE",
      riderProfile: { create: { vehicleType: data.vehicleType, isActive: true } },
    },
  });
  revalidatePath("/admin/riders");
  return { ok: true };
}

export async function setRiderActiveAction(
  riderId: string,
  active: boolean,
): Promise<Result> {
  await requireAdmin();
  const rider = await db.riderProfile.findUnique({
    where: { id: riderId },
    select: { id: true },
  });
  if (!rider) return { ok: false, error: "Rider not found." };

  await db.riderProfile.update({ where: { id: riderId }, data: { isActive: active } });
  revalidatePath("/admin/riders");
  return { ok: true };
}

// ── Categories ──────────────────────────────────────────────────────────────

export async function createCategoryAction(values: unknown): Promise<Result> {
  await requireAdmin();
  const parsed = categorySchema.safeParse(values);
  if (!parsed.success) return { ok: false, error: "Enter a valid category name." };

  const name = parsed.data.name.trim();
  const slug = await uniqueSlug(name, async (candidate) => {
    const taken = await db.category.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });
    return taken !== null;
  });
  await db.category.create({ data: { name, slug } });
  revalidatePath("/admin/categories");
  return { ok: true };
}

export async function renameCategoryAction(
  categoryId: string,
  values: unknown,
): Promise<Result> {
  await requireAdmin();
  const parsed = categorySchema.safeParse(values);
  if (!parsed.success) return { ok: false, error: "Enter a valid category name." };

  await db.category.update({
    where: { id: categoryId },
    data: { name: parsed.data.name.trim(), slug: slugify(parsed.data.name) },
  });
  revalidatePath("/admin/categories");
  return { ok: true };
}

export async function deleteCategoryAction(categoryId: string): Promise<Result> {
  await requireAdmin();
  // Products keep existing (categoryId set null by FK) — safe to delete.
  await db.category.delete({ where: { id: categoryId } });
  revalidatePath("/admin/categories");
  return { ok: true };
}
