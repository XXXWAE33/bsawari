"use server";

import { revalidatePath } from "next/cache";

import { requireRider } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { canTransition } from "@/lib/orders/lifecycle";
import { recordStatusChange } from "@/lib/orders/transition";
import { uploadFile, UploadError } from "@/lib/storage";
import type { OrderStatus } from "@/generated/prisma/enums";

type Result<T = undefined> =
  | { ok: true; data?: T }
  | { ok: false; error: string };

/** Confirms the assignment belongs to this rider; returns the order + status. */
async function ownedOrder(riderId: string, orderId: string) {
  const assignment = await db.assignment.findUnique({
    where: { orderId },
    include: { order: { select: { status: true } } },
  });
  if (!assignment || assignment.riderId !== riderId) return null;
  return assignment;
}

export async function acceptDeliveryAction(orderId: string): Promise<Result> {
  const { profile } = await requireRider();
  const assignment = await ownedOrder(profile.id, orderId);
  if (!assignment) return { ok: false, error: "Delivery not found." };

  if (!assignment.acceptedAt) {
    await db.assignment.update({
      where: { orderId },
      data: { acceptedAt: new Date() },
    });
  }
  revalidatePath(`/rider/deliveries/${orderId}`);
  revalidatePath("/rider");
  return { ok: true };
}

export async function riderUpdateStatusAction(
  orderId: string,
  nextStatus: OrderStatus,
  note?: string,
): Promise<Result> {
  const { session, profile } = await requireRider();
  const assignment = await ownedOrder(profile.id, orderId);
  if (!assignment) return { ok: false, error: "Delivery not found." };

  if (!canTransition(assignment.order.status, nextStatus, "RIDER")) {
    return { ok: false, error: "That status change isn't allowed right now." };
  }

  // FAILED / RETURNED require a reason.
  if ((nextStatus === "FAILED" || nextStatus === "RETURNED") && !note?.trim()) {
    return { ok: false, error: "Add a reason for a failed or returned delivery." };
  }

  await recordStatusChange({
    orderId,
    status: nextStatus,
    changedById: session.user.id,
    changedByName: session.user.name ?? "Rider",
    note: note?.trim() || null,
  });

  revalidatePath(`/rider/deliveries/${orderId}`);
  revalidatePath("/rider");
  revalidatePath("/rider/history");
  return { ok: true };
}

export async function uploadDeliveryProofAction(
  orderId: string,
  formData: FormData,
): Promise<Result<{ url: string }>> {
  const { profile } = await requireRider();
  const assignment = await ownedOrder(profile.id, orderId);
  if (!assignment) return { ok: false, error: "Delivery not found." };

  const file = formData.get("file");
  if (!(file instanceof File)) return { ok: false, error: "No photo received." };

  try {
    const { url } = await uploadFile(file, "proofs");
    await db.order.update({
      where: { id: orderId },
      data: { deliveryProofUrl: url },
    });
    revalidatePath(`/rider/deliveries/${orderId}`);
    return { ok: true, data: { url } };
  } catch (error) {
    if (error instanceof UploadError) return { ok: false, error: error.message };
    console.error("Proof upload failed:", error);
    return { ok: false, error: "Upload failed — try again." };
  }
}

/** Periodic live-location push while a delivery is active (~every 10-15s). */
export async function updateRiderLocationAction(
  lat: number,
  lng: number,
): Promise<Result> {
  const { profile } = await requireRider();
  if (
    typeof lat !== "number" ||
    typeof lng !== "number" ||
    Number.isNaN(lat) ||
    Number.isNaN(lng) ||
    Math.abs(lat) > 90 ||
    Math.abs(lng) > 180
  ) {
    return { ok: false, error: "Invalid coordinates." };
  }
  await db.riderProfile.update({
    where: { id: profile.id },
    data: { currentLat: lat, currentLng: lng, lastSeenAt: new Date() },
  });
  return { ok: true };
}

export async function setRiderSelfActiveAction(active: boolean): Promise<Result> {
  const { profile } = await requireRider();
  await db.riderProfile.update({
    where: { id: profile.id },
    data: { isActive: active },
  });
  revalidatePath("/rider/profile");
  revalidatePath("/rider");
  return { ok: true };
}
