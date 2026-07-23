import "server-only";

import { db } from "@/lib/db";
import type { OrderStatus } from "@/generated/prisma/enums";
import { formatAddress } from "@/lib/nepal";

export type RiderDeliveryRow = {
  orderId: string;
  orderNo: string;
  status: OrderStatus;
  customerName: string;
  customerPhone: string;
  dropAddress: string;
  shopName: string;
  amountNPR: number;
  paymentType: string;
  acceptedAt: string | null;
  assignedAt: string;
};

const ACTIVE: OrderStatus[] = ["ASSIGNED", "PICKED_UP", "EN_ROUTE"];

function toRow(a: {
  acceptedAt: Date | null;
  assignedAt: Date;
  order: {
    id: string;
    orderNo: string;
    status: OrderStatus;
    customerName: string;
    customerPhone: string;
    amountNPR: number;
    paymentType: string;
    tole: string | null;
    wardNo: number;
    municipality: string;
    district: string;
    province: string;
    vendor: { shopName: string };
  };
}): RiderDeliveryRow {
  return {
    orderId: a.order.id,
    orderNo: a.order.orderNo,
    status: a.order.status,
    customerName: a.order.customerName,
    customerPhone: a.order.customerPhone,
    dropAddress: formatAddress(a.order),
    shopName: a.order.vendor.shopName,
    amountNPR: a.order.amountNPR,
    paymentType: a.order.paymentType,
    acceptedAt: a.acceptedAt?.toISOString() ?? null,
    assignedAt: a.assignedAt.toISOString(),
  };
}

const orderInclude = {
  order: { include: { vendor: { select: { shopName: true } } } },
} as const;

/** Active (not yet delivered/failed) deliveries assigned to this rider. */
export async function getRiderActiveDeliveries(
  riderId: string,
): Promise<RiderDeliveryRow[]> {
  const assignments = await db.assignment.findMany({
    where: { riderId, order: { status: { in: ACTIVE } } },
    orderBy: { assignedAt: "desc" },
    include: orderInclude,
  });
  return assignments.map(toRow);
}

/** Completed deliveries (delivered / failed / returned). */
export async function getRiderCompletedDeliveries(
  riderId: string,
): Promise<RiderDeliveryRow[]> {
  const assignments = await db.assignment.findMany({
    where: {
      riderId,
      order: { status: { in: ["DELIVERED", "FAILED", "RETURNED"] } },
    },
    orderBy: { assignedAt: "desc" },
    take: 20,
    include: orderInclude,
  });
  return assignments.map(toRow);
}

export type RiderDeliveryDetail = RiderDeliveryRow & {
  pickupLat: number | null;
  pickupLng: number | null;
  dropLat: number | null;
  dropLng: number | null;
  pickupAddress: string;
  addressNote: string | null;
  items: { name: string; quantity: number; unitPriceNPR: number }[];
};

/** Returns null unless the order is assigned to THIS rider. */
export async function getRiderDeliveryDetail(
  riderId: string,
  orderId: string,
): Promise<RiderDeliveryDetail | null> {
  const assignment = await db.assignment.findUnique({
    where: { orderId },
    include: {
      order: {
        include: {
          vendor: true,
          items: { include: { product: { select: { name: true } } } },
        },
      },
    },
  });
  if (!assignment || assignment.riderId !== riderId) return null;

  const o = assignment.order;
  return {
    ...toRow({
      acceptedAt: assignment.acceptedAt,
      assignedAt: assignment.assignedAt,
      order: { ...o, vendor: { shopName: o.vendor.shopName } },
    }),
    pickupLat: o.pickupLat,
    pickupLng: o.pickupLng,
    dropLat: o.dropLat,
    dropLng: o.dropLng,
    pickupAddress: formatAddress({
      tole: o.vendor.tole,
      wardNo: o.vendor.wardNo,
      municipality: o.vendor.municipality,
      district: o.vendor.district,
      province: o.vendor.province,
    }),
    addressNote: o.addressNote,
    items: o.items.map((it) => ({
      name: it.product.name,
      quantity: it.quantity,
      unitPriceNPR: it.unitPriceNPR,
    })),
  };
}
