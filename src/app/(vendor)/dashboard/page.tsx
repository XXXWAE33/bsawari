import { ArrowRight, Clock, Package, Plus, Truck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { EmptyState } from "@/components/empty-state";
import { StatCounter } from "@/components/motion/stat-counter";
import { OrderStatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireVendor } from "@/lib/auth/guards";
import { getVendorOverview } from "@/lib/data/vendor";
import { formatNPR, formatRelative } from "@/lib/format";

export const metadata: Metadata = { title: "Vendor dashboard" };

export default async function VendorOverviewPage() {
  const { profile } = await requireVendor();
  const overview = await getVendorOverview(profile.id);

  const stats = [
    { label: "Total products", value: overview.totalProducts, npr: false },
    { label: "Active orders", value: overview.activeOrders, npr: false },
    { label: "Delivered this week", value: overview.deliveredThisWeek, npr: false },
    { label: "Revenue (delivered)", value: overview.revenueNPR, npr: true },
  ];

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
            Overview
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold">
            {profile.shopName}
          </h1>
        </div>
        {profile.isVerified && (
          <Button asChild variant="brand">
            <Link href="/dashboard/products/new">
              <Plus /> Add product
            </Link>
          </Button>
        )}
      </div>

      {!profile.isVerified && (
        <Card className="border-amber-500/40 bg-amber-500/10">
          <CardHeader className="flex-row items-start gap-3 space-y-0">
            <Clock className="mt-0.5 size-5 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden />
            <div>
              <CardTitle className="text-base">Awaiting verification</CardTitle>
              <CardDescription className="mt-1">
                Our team is reviewing your shop. You can complete your{" "}
                <Link href="/dashboard/profile" className="underline underline-offset-4">
                  profile
                </Link>{" "}
                meanwhile — product uploads unlock once you&apos;re verified.
              </CardDescription>
            </div>
          </CardHeader>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardHeader className="gap-1">
              <CardDescription>{s.label}</CardDescription>
              <CardTitle className="text-2xl font-bold tabular-nums">
                {s.npr ? (
                  formatNPR(s.value)
                ) : (
                  <StatCounter value={s.value} />
                )}
              </CardTitle>
            </CardHeader>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Truck className="size-5 text-brand" aria-hidden /> Recent orders
          </CardTitle>
          <Button asChild variant="ghost" size="sm">
            <Link href="/dashboard/orders">
              All orders <ArrowRight />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {overview.recentOrders.length === 0 ? (
            <EmptyState
              icon={Package}
              title="No orders yet"
              description="When an admin creates an order for your products, it will appear here and update live as the delivery progresses."
              className="border-0"
            />
          ) : (
            <ul className="divide-y">
              {overview.recentOrders.map((o) => (
                <li
                  key={o.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 font-medium">
                      <span className="font-mono text-sm">{o.orderNo}</span>
                      <span className="text-muted-foreground">·</span>
                      <span className="truncate">{o.customerName}</span>
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {o.itemCount} item{o.itemCount === 1 ? "" : "s"} ·{" "}
                      {formatNPR(o.amountNPR)} · updated{" "}
                      {formatRelative(o.updatedAt)}
                      {o.riderName ? ` · ${o.riderName}` : ""}
                    </p>
                  </div>
                  <OrderStatusBadge status={o.status} />
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
