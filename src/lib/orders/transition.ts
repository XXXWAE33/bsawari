import "server-only";

import { db } from "@/lib/db";
import type { OrderStatus } from "@/generated/prisma/enums";
import { publishOrderEvent } from "@/lib/realtime/bus";
import { sendSms } from "@/lib/sms";

/**
 * Records a status change atomically: appends to the StatusEvent timeline,
 * updates the order, then publishes to the live bus so every watcher's
 * timeline updates without a refresh. This is the ONLY way order status
 * should change — it keeps the timeline and the order row in lockstep.
 * Customer-facing statuses also fire an SMS with the public tracking link.
 */
export async function recordStatusChange(params: {
  orderId: string;
  status: OrderStatus;
  changedById: string;
  changedByName: string;
  note?: string | null;
}): Promise<void> {
  const { orderId, status, changedById, changedByName, note } = params;

  const event = await db.$transaction(async (tx) => {
    await tx.order.update({ where: { id: orderId }, data: { status } });
    return tx.statusEvent.create({
      data: { orderId, status, changedById, note: note ?? null },
    });
  });

  publishOrderEvent({
    orderId,
    status,
    note: note ?? null,
    changedByName,
    createdAt: event.createdAt.toISOString(),
  });

  await notifyCustomer(orderId, status).catch((e) =>
    console.error("Customer SMS failed:", e),
  );
}

const CUSTOMER_SMS: Partial<Record<OrderStatus, (orderNo: string) => string>> = {
  ASSIGNED: (no) => `bSawari: order ${no} has a rider on the way.`,
  EN_ROUTE: (no) => `bSawari: order ${no} is out for delivery.`,
  DELIVERED: (no) => `bSawari: order ${no} delivered. Thank you!`,
  FAILED: (no) => `bSawari: delivery of order ${no} failed. We'll be in touch.`,
};

async function notifyCustomer(orderId: string, status: OrderStatus) {
  const template = CUSTOMER_SMS[status];
  if (!template) return;

  const order = await db.order.findUnique({
    where: { id: orderId },
    select: { orderNo: true, customerPhone: true, trackingToken: true },
  });
  if (!order) return;

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const trackUrl = `${appUrl}/track/${order.trackingToken}`;
  await sendSms({
    to: order.customerPhone,
    message: `${template(order.orderNo)} Track: ${trackUrl}`,
  });
}
