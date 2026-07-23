import "server-only";

import { db } from "@/lib/db";
import type { Role } from "@/generated/prisma/enums";

/**
 * Can this user view this order? Admin: any. Vendor: only their own.
 * Rider: only orders assigned to them. Used by the SSE stream and any
 * cross-role order reads.
 */
export async function canViewOrder(
  userId: string,
  role: Role,
  orderId: string,
): Promise<boolean> {
  if (role === "ADMIN") {
    const exists = await db.order.findUnique({
      where: { id: orderId },
      select: { id: true },
    });
    return exists !== null;
  }

  if (role === "VENDOR") {
    const order = await db.order.findUnique({
      where: { id: orderId },
      select: { vendor: { select: { userId: true } } },
    });
    return order?.vendor.userId === userId;
  }

  if (role === "RIDER") {
    const assignment = await db.assignment.findUnique({
      where: { orderId },
      select: { rider: { select: { userId: true } } },
    });
    return assignment?.rider.userId === userId;
  }

  return false;
}
