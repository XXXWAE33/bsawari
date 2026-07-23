import { Package } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";

import { ProductApprovalActions } from "@/components/admin/product-approval-actions";
import { DashboardSearch } from "@/components/dashboard/dashboard-search";
import { EmptyState } from "@/components/empty-state";
import { ProductStatusBadge } from "@/components/status-badge";
import { Card, CardContent } from "@/components/ui/card";
import { FilterTabs } from "@/components/admin/filter-tabs";
import { requireAdmin } from "@/lib/auth/guards";
import { getAdminProducts } from "@/lib/data/admin";
import { formatNPR, formatRelative } from "@/lib/format";

export const metadata: Metadata = { title: "Product approvals" };

const FILTERS = ["pending", "approved", "rejected", "all"] as const;

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string; q?: string }>;
}) {
  await requireAdmin();
  const { filter, q } = await searchParams;
  const active = (FILTERS as readonly string[]).includes(filter ?? "")
    ? (filter as (typeof FILTERS)[number])
    : "pending";
  const products = await getAdminProducts(active, q);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <div>
        <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
          Inbox
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold">Product approvals</h1>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterTabs
          defaultValue="pending"
          tabs={[
            { label: "Pending", value: "pending" },
            { label: "Approved", value: "approved" },
            { label: "Rejected", value: "rejected" },
            { label: "All", value: "all" },
          ]}
        />
        <Suspense>
          <DashboardSearch placeholder="Search products or shops…" />
        </Suspense>
      </div>

      {products.length === 0 ? (
        <EmptyState
          icon={Package}
          title="Nothing here"
          description={
            active === "pending"
              ? "No products are waiting for approval. Good work."
              : "No products match this filter."
          }
        />
      ) : (
        <div className="space-y-3">
          {products.map((p) => (
            <Card key={p.id}>
              <CardContent className="flex flex-col gap-4 p-4 sm:flex-row">
                <div className="relative size-24 shrink-0 overflow-hidden rounded-lg border bg-muted sm:size-28">
                  {p.imageUrl && (
                    <Image src={p.imageUrl} alt="" fill sizes="112px" className="object-cover" />
                  )}
                </div>
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold">{p.name}</h2>
                    <ProductStatusBadge status={p.status} />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {p.shopName} · {p.categoryName ?? "Uncategorised"} ·{" "}
                    {formatNPR(p.priceNPR)}
                    {p.unit ? ` ${p.unit}` : ""} · {p.stock} in stock
                  </p>
                  <p className="line-clamp-2 text-sm text-muted-foreground">
                    {p.description}
                  </p>
                  {p.status === "REJECTED" && p.rejectionReason && (
                    <p className="text-sm text-destructive">
                      Rejected: {p.rejectionReason}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Submitted {formatRelative(p.createdAt)}
                  </p>
                </div>
                {p.status === "PENDING_APPROVAL" && (
                  <div className="flex items-start">
                    <ProductApprovalActions productId={p.id} productName={p.name} />
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
