import "server-only";

import { db } from "@/lib/db";
import type { OrderStatus } from "@/generated/prisma/enums";
import { formatAddress } from "@/lib/nepal";

export type PublicTracking = {
  orderId: string;
  orderNo: string;
  status: OrderStatus;
  customerName: string;
  shopName: string;
  dropArea: string;
  riderName: string | null;
  amountNPR: number;
  paymentType: string;
  timeline: {
    id: string;
    status: OrderStatus;
    note: string | null;
    changedByName: string;
    createdAt: string;
  }[];
};

/** Read-only order view keyed by the public tracking token (no login). */
export async function getOrderByTrackingToken(
  token: string,
): Promise<PublicTracking | null> {
  const o = await db.order.findUnique({
    where: { trackingToken: token },
    include: {
      vendor: { select: { shopName: true } },
      assignment: {
        include: { rider: { include: { user: { select: { name: true } } } } },
      },
      events: {
        orderBy: { createdAt: "asc" },
        include: { changedBy: { select: { name: true } } },
      },
    },
  });
  if (!o) return null;

  return {
    orderId: o.id,
    orderNo: o.orderNo,
    status: o.status,
    customerName: o.customerName,
    shopName: o.vendor.shopName,
    // Coarse area only — don't expose the full address publicly.
    dropArea: formatAddress({
      municipality: o.municipality,
      district: o.district,
      province: o.province,
    }),
    riderName: o.assignment?.rider.user.name ?? null,
    amountNPR: o.amountNPR,
    paymentType: o.paymentType,
    timeline: o.events.map((e) => ({
      id: e.id,
      status: e.status,
      note: e.note,
      changedByName: e.changedBy.name,
      createdAt: e.createdAt.toISOString(),
    })),
  };
}
