import { Plus, Truck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { FilterTabs } from "@/components/admin/filter-tabs";
import { DashboardSearch } from "@/components/dashboard/dashboard-search";
import { EmptyState } from "@/components/empty-state";
import { OrderStatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { requireAdmin } from "@/lib/auth/guards";
import { getAdminOrders } from "@/lib/data/admin";
import type { OrderStatus } from "@/generated/prisma/enums";
import { formatNPR, formatRelative } from "@/lib/format";

export const metadata: Metadata = { title: "Orders" };

const STATUS_FILTERS = ["all", "active", "DELIVERED", "FAILED"] as const;

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  await requireAdmin();
  const { status, q } = await searchParams;
  const active = (STATUS_FILTERS as readonly string[]).includes(status ?? "")
    ? (status as (typeof STATUS_FILTERS)[number])
    : "all";

  const orders = await getAdminOrders({
    query: q,
    status: active as OrderStatus | "all" | "active",
  });

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
            Dispatch
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold">Orders</h1>
        </div>
        <Button asChild variant="brand">
          <Link href="/admin/orders/new">
            <Plus /> Create order
          </Link>
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterTabs
          paramKey="status"
          defaultValue="all"
          tabs={[
            { label: "All", value: "all" },
            { label: "Active", value: "active" },
            { label: "Delivered", value: "DELIVERED" },
            { label: "Failed", value: "FAILED" },
          ]}
        />
        <Suspense>
          <DashboardSearch placeholder="Order no, customer, shop…" />
        </Suspense>
      </div>

      {orders.length === 0 ? (
        <EmptyState
          icon={Truck}
          title="No orders"
          description="Create an order from an approved product to start a delivery."
          action={
            <Button asChild variant="brand">
              <Link href="/admin/orders/new">
                <Plus /> Create order
              </Link>
            </Button>
          }
        />
      ) : (
        <>
          <Card className="hidden overflow-hidden py-0 lg:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead>Shop</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Rider</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="text-right">Updated</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((o) => (
                  <TableRow key={o.id}>
                    <TableCell>
                      <Link
                        href={`/admin/orders/${o.id}`}
                        className="font-mono text-sm font-medium hover:underline"
                      >
                        {o.orderNo}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        {o.paymentType} · {o.district}
                      </p>
                    </TableCell>
                    <TableCell className="max-w-40 truncate">{o.shopName}</TableCell>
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

          <div className="grid gap-3 lg:hidden">
            {orders.map((o) => (
              <Link key={o.id} href={`/admin/orders/${o.id}`}>
                <Card className="transition-colors hover:border-brand/50">
                  <CardContent className="space-y-2 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-sm font-medium">
                        {o.orderNo}
                      </span>
                      <OrderStatusBadge status={o.status} />
                    </div>
                    <p className="text-sm">
                      {o.shopName} → {o.customerName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatNPR(o.amountNPR)} · {o.paymentType} ·{" "}
                      {o.riderName ?? "Unassigned"} · {formatRelative(o.updatedAt)}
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
