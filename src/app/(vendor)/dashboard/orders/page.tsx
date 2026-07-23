import { Truck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { EmptyState } from "@/components/empty-state";
import { OrderStatusBadge } from "@/components/status-badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { requireVendor } from "@/lib/auth/guards";
import { getVendorOrders } from "@/lib/data/vendor";
import { formatNPR, formatRelative } from "@/lib/format";

export const metadata: Metadata = { title: "Orders" };

export default async function VendorOrdersPage() {
  const { profile } = await requireVendor();
  const orders = await getVendorOrders(profile.id);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <div>
        <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
          Deliveries
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold">Orders</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Live status of every order placed for your products.
        </p>
      </div>

      {orders.length === 0 ? (
        <EmptyState
          icon={Truck}
          title="No orders yet"
          description="When an admin creates an order for your products, it appears here and updates live as the delivery moves."
        />
      ) : (
        <>
          <Card className="hidden overflow-hidden py-0 md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Rider</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="text-right">Updated</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((o) => (
                  <TableRow key={o.id} className="cursor-pointer">
                    <TableCell>
                      <Link
                        href={`/dashboard/orders/${o.id}`}
                        className="font-mono text-sm font-medium hover:underline"
                      >
                        {o.orderNo}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        {o.itemCount} item{o.itemCount === 1 ? "" : "s"}
                      </p>
                    </TableCell>
                    <TableCell>{o.customerName}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {o.riderName ?? "—"}
                    </TableCell>
                    <TableCell>
                      <OrderStatusBadge status={o.status} />
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatNPR(o.amountNPR)}
                    </TableCell>
                    <TableCell className="text-right text-sm text-muted-foreground">
                      {formatRelative(o.updatedAt)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          <div className="grid gap-3 md:hidden">
            {orders.map((o) => (
              <Link key={o.id} href={`/dashboard/orders/${o.id}`}>
                <Card className="transition-colors hover:border-brand/50">
                  <CardContent className="space-y-2 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-sm font-medium">
                        {o.orderNo}
                      </span>
                      <OrderStatusBadge status={o.status} />
                    </div>
                    <p className="text-sm">{o.customerName}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatNPR(o.amountNPR)} ·{" "}
                      {o.riderName ? `${o.riderName} · ` : ""}
                      {formatRelative(o.updatedAt)}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
