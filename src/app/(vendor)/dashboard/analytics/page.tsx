import { Package, TrendingUp } from "lucide-react";
import type { Metadata } from "next";

import { EmptyState } from "@/components/empty-state";
import { StatCounter } from "@/components/motion/stat-counter";
import { OrderStatusBadge } from "@/components/status-badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireVendor } from "@/lib/auth/guards";
import { getVendorAnalytics } from "@/lib/data/vendor";
import { formatNPR } from "@/lib/format";

export const metadata: Metadata = { title: "Analytics" };

export default async function VendorAnalyticsPage() {
  const { profile } = await requireVendor();
  const a = await getVendorAnalytics(profile.id);

  const stats = [
    { label: "Total products", value: a.totalProducts, npr: false },
    { label: "Approved", value: a.approvedProducts, npr: false },
    { label: "Orders this week", value: a.ordersThisWeek, npr: false },
    { label: "Revenue (delivered)", value: a.revenueNPR, npr: true },
  ];

  const maxUnits = Math.max(1, ...a.topProducts.map((p) => p.unitsSold));

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8">
      <div>
        <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
          Insights
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold">Analytics</h1>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <TrendingUp className="size-5 text-brand" aria-hidden /> Top sellers
            </CardTitle>
            <CardDescription>By units delivered, all time.</CardDescription>
          </CardHeader>
          <CardContent>
            {a.topProducts.length === 0 ? (
              <EmptyState
                icon={Package}
                title="No sales yet"
                description="Top-selling products appear here once orders are delivered."
                className="border-0 py-8"
              />
            ) : (
              <ul className="space-y-4">
                {a.topProducts.map((p) => (
                  <li key={p.name} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="truncate font-medium">{p.name}</span>
                      <span className="shrink-0 tabular-nums text-muted-foreground">
                        {p.unitsSold} sold · {formatNPR(p.revenueNPR)}
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-brand"
                        style={{ width: `${(p.unitsSold / maxUnits) * 100}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Orders by status</CardTitle>
            <CardDescription>Every order placed for your products.</CardDescription>
          </CardHeader>
          <CardContent>
            {a.statusCounts.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No orders yet.
              </p>
            ) : (
              <ul className="space-y-3">
                {a.statusCounts.map((s) => (
                  <li key={s.status} className="flex items-center justify-between">
                    <OrderStatusBadge status={s.status} />
                    <span className="text-sm font-medium tabular-nums">
                      {s.count}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
