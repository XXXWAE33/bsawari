import { Bike } from "lucide-react";
import type { Metadata } from "next";

import { AddRiderDialog, RiderActiveToggle } from "@/components/admin/rider-manager";
import { EmptyState } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { requireAdmin } from "@/lib/auth/guards";
import { getAdminRiders } from "@/lib/data/admin";
import { formatRelative } from "@/lib/format";

export const metadata: Metadata = { title: "Riders" };

export default async function AdminRidersPage() {
  await requireAdmin();
  const riders = await getAdminRiders();

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
            Management
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold">Riders</h1>
        </div>
        <AddRiderDialog />
      </div>

      {riders.length === 0 ? (
        <EmptyState
          icon={Bike}
          title="No riders yet"
          description="Add your first rider so you can assign deliveries."
        />
      ) : (
        <div className="space-y-3">
          {riders.map((r) => (
            <Card key={r.id}>
              <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold">{r.name}</h2>
                    <Badge variant="secondary" className="capitalize">
                      {r.vehicleType.toLowerCase()}
                    </Badge>
                    {r.activeLoad > 0 && (
                      <Badge className="border-blue-500/30 bg-blue-500/15 text-blue-700 dark:text-blue-400">
                        {r.activeLoad} active
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {r.email}
                    {r.phone ? ` · ${r.phone}` : ""}
                    {r.lastSeenAt ? ` · seen ${formatRelative(r.lastSeenAt)}` : ""}
                  </p>
                </div>
                <RiderActiveToggle riderId={r.id} isActive={r.isActive} />
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
