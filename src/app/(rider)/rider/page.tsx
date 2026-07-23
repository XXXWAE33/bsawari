import { MapPin, Package, Phone } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { EmptyState } from "@/components/empty-state";
import { OrderStatusBadge } from "@/components/status-badge";
import { Card, CardContent } from "@/components/ui/card";
import { requireRider } from "@/lib/auth/guards";
import { getRiderActiveDeliveries } from "@/lib/data/rider";
import { formatNPR } from "@/lib/format";

export const metadata: Metadata = { title: "My deliveries" };

export default async function RiderDeliveriesPage() {
  const { profile } = await requireRider();
  const deliveries = await getRiderActiveDeliveries(profile.id);

  return (
    <div className="mx-auto w-full max-w-2xl space-y-5">
      <div>
        <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
          Active
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold">My deliveries</h1>
      </div>

      {deliveries.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No active deliveries"
          description="When dispatch assigns you a delivery, it will appear here with the route and customer details."
        />
      ) : (
        <ul className="space-y-3">
          {deliveries.map((d) => (
            <li key={d.orderId}>
              <Link href={`/rider/deliveries/${d.orderId}`} className="block">
                <Card className="transition-colors hover:border-brand/50">
                  <CardContent className="space-y-3 pt-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-sm font-medium">
                        {d.orderNo}
                      </span>
                      <OrderStatusBadge status={d.status} />
                    </div>
                    <div className="flex items-start gap-2 text-sm">
                      <MapPin className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
                      <span>{d.dropAddress}</span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-sm">
                      <span className="flex items-center gap-1.5 text-muted-foreground">
                        <Phone className="size-3.5" aria-hidden />
                        {d.customerName}
                      </span>
                      <span className="font-medium">
                        {formatNPR(d.amountNPR)}{" "}
                        <span className="text-xs text-muted-foreground">
                          {d.paymentType}
                        </span>
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
