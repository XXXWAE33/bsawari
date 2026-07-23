import {
  ArrowRight,
  Bike,
  CheckCircle2,
  Package,
  Truck,
} from "lucide-react";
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
import { requireAdmin } from "@/lib/auth/guards";
import { getAdminOverview } from "@/lib/data/admin";
import { formatNPR, formatRelative } from "@/lib/format";

export const metadata: Metadata = { title: "Admin overview" };

export default async function AdminOverviewPage() {
  await requireAdmin();
  const o = await getAdminOverview();

  const stats = [
    { label: "Total orders", value: o.totalOrders, npr: false },
    { label: "In transit", value: o.inTransit, npr: false },
    { label: "Delivered today", value: o.deliveredToday, npr: false },
    { label: "Active riders", value: o.activeRiders, npr: false },
    { label: "Revenue (delivered)", value: o.revenueNPR, npr: true },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8">
      <div>
        <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
          Control room
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold">Platform overview</h1>
      </div>

      {/* action queue */}
      {(o.pendingProducts > 0 || o.pendingVendors > 0) && (
        <div className="grid gap-4 sm:grid-cols-2">
          {o.pendingProducts > 0 && (
            <Card className="border-amber-500/40 bg-amber-500/10">
              <CardContent className="flex items-center justify-between gap-3 pt-6">
                <div className="flex items-center gap-3">
                  <Package className="size-5 text-amber-600 dark:text-amber-400" aria-hidden />
                  <div>
                    <p className="font-semibold">
                      {o.pendingProducts} product
                      {o.pendingProducts === 1 ? "" : "s"} awaiting approval
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Review and approve or reject.
                    </p>
                  </div>
                </div>
                <Button asChild size="sm" variant="brand">
                  <Link href="/admin/products">
                    Review <ArrowRight />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          )}
          {o.pendingVendors > 0 && (
            <Card className="border-amber-500/40 bg-amber-500/10">
              <CardContent className="flex items-center justify-between gap-3 pt-6">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="size-5 text-amber-600 dark:text-amber-400" aria-hidden />
                  <div>
                    <p className="font-semibold">
                      {o.pendingVendors} vendor
                      {o.pendingVendors === 1 ? "" : "s"} to verify
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Approve new shops to let them sell.
                    </p>
                  </div>
                </div>
                <Button asChild size="sm" variant="brand">
                  <Link href="/admin/vendors">
                    Verify <ArrowRight />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardHeader className="gap-1">
              <CardDescription>{s.label}</CardDescription>
              <CardTitle className="text-2xl font-bold tabular-nums">
                {s.npr ? formatNPR(s.value) : <StatCounter value={s.value} />}
              </CardTitle>
            </CardHeader>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Truck className="size-5 text-brand" aria-hidden /> Recent orders
            </CardTitle>
            <Button asChild variant="ghost" size="sm">
              <Link href="/admin/orders">
                All orders <ArrowRight />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {o.recentOrders.length === 0 ? (
              <EmptyState
                icon={Package}
                title="No orders yet"
                description="Create your first order from an approved product."
                className="border-0"
              />
            ) : (
              <ul className="divide-y">
                {o.recentOrders.map((order) => (
                  <li
                    key={order.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                  >
                    <div className="min-w-0">
                      <p className="flex items-center gap-2 font-medium">
                        <span className="font-mono text-sm">{order.orderNo}</span>
                        <span className="text-muted-foreground">·</span>
                        <span className="truncate">{order.shopName}</span>
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {order.customerName} · {formatNPR(order.amountNPR)} ·{" "}
                        {formatRelative(order.updatedAt)}
                      </p>
                    </div>
                    <OrderStatusBadge status={order.status} />
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Bike className="size-5 text-brand" aria-hidden /> Quick actions
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2">
            <Button asChild variant="brand">
              <Link href="/admin/orders/new">Create order</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/admin/products">Review products</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/admin/riders">Manage riders</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/admin/map">Live delivery map</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
