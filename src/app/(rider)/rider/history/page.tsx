import { PackageCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { EmptyState } from "@/components/empty-state";
import { OrderStatusBadge } from "@/components/status-badge";
import { Card, CardContent } from "@/components/ui/card";
import { requireRider } from "@/lib/auth/guards";
import { getRiderCompletedDeliveries } from "@/lib/data/rider";
import { formatNPR } from "@/lib/format";

export const metadata: Metadata = { title: "History" };

export default async function RiderHistoryPage() {
  const { profile } = await requireRider();
  const deliveries = await getRiderCompletedDeliveries(profile.id);

  return (
    <div className="mx-auto w-full max-w-2xl space-y-5">
      <div>
        <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
          Completed
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold">History</h1>
      </div>

      {deliveries.length === 0 ? (
        <EmptyState
          icon={PackageCheck}
          title="No completed deliveries yet"
          description="Delivered, failed and returned orders show up here."
        />
      ) : (
        <ul className="space-y-3">
          {deliveries.map((d) => (
            <li key={d.orderId}>
              <Link href={`/rider/deliveries/${d.orderId}`}>
                <Card className="transition-colors hover:border-brand/50">
                  <CardContent className="space-y-2 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-sm font-medium">
                        {d.orderNo}
                      </span>
                      <OrderStatusBadge status={d.status} />
                    </div>
                    <p className="text-sm">{d.customerName}</p>
                    <p className="text-xs text-muted-foreground">
                      {d.dropAddress}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatNPR(d.amountNPR)} · {d.paymentType}
                    </p>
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
