import { ArrowLeft, MapPin, Package, Phone, Store } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { DeliveryMap } from "@/components/maps/delivery-map";
import { LiveOrderTimeline } from "@/components/live-order-timeline";
import { RiderDeliveryControls } from "@/components/rider/delivery-controls";
import { LocationTracker } from "@/components/rider/location-tracker";
import { getDirections } from "@/lib/maps/geocode";
import { OrderStatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireRider } from "@/lib/auth/guards";
import { getRiderDeliveryDetail } from "@/lib/data/rider";
import { db } from "@/lib/db";
import { formatNPR } from "@/lib/format";
import { nextStatusesFor } from "@/lib/orders/lifecycle";
import type { OrderStatus } from "@/generated/prisma/enums";

export const metadata: Metadata = { title: "Delivery" };

const ACTIVE: OrderStatus[] = ["ASSIGNED", "PICKED_UP", "EN_ROUTE"];

export default async function RiderDeliveryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { profile } = await requireRider();
  const { id } = await params;
  const delivery = await getRiderDeliveryDetail(profile.id, id);
  if (!delivery) notFound();

  // Timeline + proof + accepted flag for the controls.
  const order = await db.order.findUnique({
    where: { id },
    select: {
      status: true,
      deliveryProofUrl: true,
      events: {
        orderBy: { createdAt: "asc" },
        include: { changedBy: { select: { name: true } } },
      },
    },
  });
  if (!order) notFound();

  const timeline = order.events.map((e) => ({
    id: e.id,
    status: e.status,
    note: e.note,
    changedByName: e.changedBy.name,
    createdAt: e.createdAt.toISOString(),
  }));

  const isActive = ACTIVE.includes(order.status);

  const pickup =
    delivery.pickupLat != null && delivery.pickupLng != null
      ? { lat: delivery.pickupLat, lng: delivery.pickupLng }
      : null;
  const drop =
    delivery.dropLat != null && delivery.dropLng != null
      ? { lat: delivery.dropLat, lng: delivery.dropLng }
      : null;
  const directions = pickup && drop ? await getDirections(pickup, drop) : null;

  return (
    <div className="mx-auto w-full max-w-2xl space-y-5 pb-24">
      <Button asChild variant="ghost" size="sm" className="-ml-2">
        <Link href="/rider">
          <ArrowLeft /> My deliveries
        </Link>
      </Button>

      <div className="flex items-center justify-between gap-3">
        <h1 className="font-mono text-xl font-bold">{delivery.orderNo}</h1>
        <OrderStatusBadge status={order.status} />
      </div>

      {isActive && <LocationTracker />}

      {/* Pickup → drop-off route */}
      <DeliveryMap
        pickup={pickup}
        drop={drop}
        polyline={directions?.polyline}
        distanceText={directions?.distanceText}
        durationText={directions?.durationText}
      />

      {/* Route */}
      <Card>
        <CardContent className="space-y-3 pt-6 text-sm">
          <div className="flex items-start gap-2">
            <Store className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
            <div>
              <p className="font-medium">Pickup · {delivery.shopName}</p>
              <p className="text-muted-foreground">{delivery.pickupAddress}</p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <MapPin className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
            <div>
              <p className="font-medium">Drop-off · {delivery.customerName}</p>
              <p className="text-muted-foreground">{delivery.dropAddress}</p>
              {delivery.addressNote && (
                <p className="text-muted-foreground">Note: {delivery.addressNote}</p>
              )}
            </div>
          </div>
          <a
            href={`tel:${delivery.customerPhone}`}
            className="flex items-center gap-2 border-t pt-3 font-medium text-brand"
          >
            <Phone className="size-4" aria-hidden />
            Call {delivery.customerPhone}
          </a>
          <p className="text-muted-foreground">
            {formatNPR(delivery.amountNPR)} · {delivery.paymentType}
          </p>
        </CardContent>
      </Card>

      {/* Items */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Package className="size-4 text-brand" aria-hidden /> Items
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="divide-y text-sm">
            {delivery.items.map((it, i) => (
              <li key={i} className="flex justify-between gap-3 py-2">
                <span>
                  {it.name}{" "}
                  <span className="text-muted-foreground">×{it.quantity}</span>
                </span>
                <span className="tabular-nums">
                  {formatNPR(it.unitPriceNPR * it.quantity)}
                </span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Timeline */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Status history</CardTitle>
        </CardHeader>
        <CardContent>
          <LiveOrderTimeline orderId={delivery.orderId} initial={timeline} />
        </CardContent>
      </Card>

      {/* Sticky action bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 p-4 backdrop-blur lg:left-60">
        <div className="mx-auto max-w-2xl">
          <RiderDeliveryControls
            orderId={delivery.orderId}
            status={order.status}
            accepted={delivery.acceptedAt !== null}
            nextStatuses={nextStatusesFor(order.status, "RIDER")}
            hasProof={order.deliveryProofUrl !== null}
          />
        </div>
      </div>
    </div>
  );
}
