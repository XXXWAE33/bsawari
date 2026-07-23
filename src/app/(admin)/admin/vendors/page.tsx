import { Store } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";

import { VendorActions } from "@/components/admin/vendor-actions";
import { DashboardSearch } from "@/components/dashboard/dashboard-search";
import { EmptyState } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { requireAdmin } from "@/lib/auth/guards";
import { getAdminVendors } from "@/lib/data/admin";
import { formatRelative } from "@/lib/format";

export const metadata: Metadata = { title: "Vendors" };

function StatusBadge({ verified, status }: { verified: boolean; status: string }) {
  if (status === "SUSPENDED") {
    return (
      <Badge className="border-red-500/30 bg-red-500/15 text-red-700 dark:text-red-400">
        Suspended
      </Badge>
    );
  }
  if (!verified) {
    return (
      <Badge className="border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-400">
        Pending
      </Badge>
    );
  }
  return (
    <Badge className="border-green-600/30 bg-green-600/15 text-green-700 dark:text-green-400">
      Verified
    </Badge>
  );
}

export default async function AdminVendorsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  await requireAdmin();
  const { q } = await searchParams;
  const vendors = await getAdminVendors(q);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
            Management
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold">Vendors</h1>
        </div>
        <Suspense>
          <DashboardSearch placeholder="Search shops or emails…" />
        </Suspense>
      </div>

      {vendors.length === 0 ? (
        <EmptyState icon={Store} title="No vendors" description="No vendors match your search." />
      ) : (
        <div className="space-y-3">
          {vendors.map((v) => (
            <Card key={v.id}>
              <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold">{v.shopName}</h2>
                    <StatusBadge verified={v.isVerified} status={v.userStatus} />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {v.ownerName} · {v.email}
                    {v.phone ? ` · ${v.phone}` : ""}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {v.address || "No address"} · {v.productCount} product
                    {v.productCount === 1 ? "" : "s"} · joined {formatRelative(v.createdAt)}
                  </p>
                </div>
                <VendorActions
                  vendorId={v.id}
                  isVerified={v.isVerified}
                  userStatus={v.userStatus}
                />
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
