import { ArrowLeft, MapPin, Phone } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { LiveOrderTimeline } from "@/components/live-order-timeline";
import { OrderStatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireVendor } from "@/lib/auth/guards";
import { getVendorOrderDetail } from "@/lib/data/vendor";
import { formatNPR } from "@/lib/format";

export const metadata: Metadata = { title: "Order" };

export default async function VendorOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { profile } = await requireVendor();
  const { id } = await params;
  const order = await getVendorOrderDetail(profile.id, id);
  if (!order) notFound();

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      <Button asChild variant="ghost" size="sm" className="-ml-2">
        <Link href="/dashboard/orders">
          <ArrowLeft /> All orders
        </Link>
      </Button>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-mono text-2xl font-bold">{order.orderNo}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {order.items.length} item{order.items.length === 1 ? "" : "s"} ·{" "}
            {formatNPR(order.amountNPR)} · {order.paymentType}
          </p>
        </div>
        <OrderStatusBadge status={order.status} className="text-sm" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Live status</CardTitle>
          </CardHeader>
          <CardContent>
            <LiveOrderTimeline orderId={order.id} initial={order.timeline} />
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Delivery</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center gap-2">
                <Phone className="size-4 text-muted-foreground" aria-hidden />
                <span>
                  {order.customerName} · {order.customerPhone}
                </span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
                <span>{order.dropAddress}</span>
              </div>
              <p className="text-muted-foreground">
                Rider: {order.riderName ?? "Not assigned yet"}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Items</CardTitle>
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
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
