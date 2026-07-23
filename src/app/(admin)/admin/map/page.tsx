import type { Metadata } from "next";

import { LiveMap } from "@/components/maps/live-map";
import { requireAdmin } from "@/lib/auth/guards";
import { getLiveMapData } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Live map" };

// Always fresh — reflects current rider positions.
export const dynamic = "force-dynamic";

export default async function AdminMapPage() {
  await requireAdmin();
  const { deliveries, riders } = await getLiveMapData();

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <div>
        <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
          Dispatch
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold">Live delivery map</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {deliveries.length} active deliver{deliveries.length === 1 ? "y" : "ies"}{" "}
          · {riders.length} rider{riders.length === 1 ? "" : "s"} sharing location
        </p>
      </div>
      <LiveMap deliveries={deliveries} riders={riders} />
    </div>
  );
}
