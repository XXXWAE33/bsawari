import { ArrowLeft, MapPin, Package, Phone, Store } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { OrderControls } from "@/components/admin/order-controls";
import { DeliveryMap } from "@/components/maps/delivery-map";
import { LiveOrderTimeline } from "@/components/live-order-timeline";
import { getDirections } from "@/lib/maps/geocode";
import { OrderStatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireAdmin } from "@/lib/auth/guards";
import { getAdminOrderDetail, getAvailableRiders } from "@/lib/data/admin";
import { formatNPR } from "@/lib/format";
import { nextStatusesFor } from "@/lib/orders/lifecycle";

export const metadata: Metadata = { title: "Order" };

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const [order, riders] = await Promise.all([
    getAdminOrderDetail(id),
    getAvailableRiders(),
  ]);
  if (!order) notFound();

  // ASSIGNED is reached via rider assignment, not a manual status button.
  const manualNext = nextStatusesFor(order.status, "ADMIN").filter(
    (s) => s !== "ASSIGNED",
  );

  const pickup =
    order.pickupLat != null && order.pickupLng != null
      ? { lat: order.pickupLat, lng: order.pickupLng }
      : null;
  const drop =
    order.dropLat != null && order.dropLng != null
      ? { lat: order.dropLat, lng: order.dropLng }
      : null;
  const directions = pickup && drop ? await getDirections(pickup, drop) : null;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <Button asChild variant="ghost" size="sm" className="-ml-2">
        <Link href="/admin/orders">
          <ArrowLeft /> All orders
        </Link>
      </Button>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-mono text-2xl font-bold">{order.orderNo}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {order.shopName} · {formatNPR(order.amountNPR)} · {order.paymentType}
          </p>
        </div>
        <OrderStatusBadge status={order.status} className="text-sm" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Dispatch controls</CardTitle>
            </CardHeader>
            <CardContent>
              <OrderControls
                orderId={order.id}
                status={order.status}
                currentRiderId={order.rider?.id ?? null}
                riders={riders}
                nextStatuses={manualNext}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Live status</CardTitle>
            </CardHeader>
            <CardContent>
              <LiveOrderTimeline orderId={order.id} initial={order.timeline} />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <DeliveryMap
            pickup={pickup}
            drop={drop}
            polyline={directions?.polyline}
            distanceText={directions?.distanceText}
            durationText={directions?.durationText}
          />
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Route</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-start gap-2">
                <Store className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
                <div>
                  <p className="font-medium">Pickup · {order.shopName}</p>
                  <p className="text-muted-foreground">{order.pickupAddress}</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
                <div>
                  <p className="font-medium">Drop-off · {order.customerName}</p>
                  <p className="text-muted-foreground">{order.dropAddress}</p>
                  {order.addressNote && (
                    <p className="text-muted-foreground">Note: {order.addressNote}</p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2 border-t pt-3">
                <Phone className="size-4 text-muted-foreground" aria-hidden />
                <span>{order.customerPhone}</span>
              </div>
              <p className="text-muted-foreground">
                Rider: {order.rider?.name ?? "Not assigned"}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Package className="size-5 text-brand" aria-hidden /> Items
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="divide-y text-sm">
                {order.items.map((it, i) => (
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
                <li className="flex justify-between gap-3 py-2 font-semibold">
                  <span>Total</span>
                  <span className="tabular-nums">{formatNPR(order.amountNPR)}</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
