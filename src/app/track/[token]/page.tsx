import { MapPin, Package } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Logo } from "@/components/logo";
import { LiveOrderTimeline } from "@/components/live-order-timeline";
import { OrderStatusBadge } from "@/components/status-badge";
import { ThemeToggle } from "@/components/theme-toggle";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getOrderByTrackingToken } from "@/lib/data/tracking";
import { formatNPR } from "@/lib/format";

export const metadata: Metadata = {
  title: "Track your delivery",
  robots: { index: false },
};

export default async function TrackPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const tracking = await getOrderByTrackingToken(token);
  if (!tracking) notFound();

  return (
    <div className="min-h-svh bg-muted/30">
      <header className="border-b bg-background">
        <div className="mx-auto flex h-16 w-full max-w-2xl items-center justify-between px-4">
          <Logo />
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto w-full max-w-2xl space-y-5 px-4 py-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm text-muted-foreground">Tracking</p>
            <h1 className="font-mono text-2xl font-bold">{tracking.orderNo}</h1>
          </div>
          <OrderStatusBadge status={tracking.status} className="text-sm" />
        </div>

        <Card>
          <CardContent className="grid gap-3 pt-6 text-sm sm:grid-cols-2">
            <div className="flex items-center gap-2">
              <Package className="size-4 text-muted-foreground" aria-hidden />
              <span>
                From <span className="font-medium">{tracking.shopName}</span>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="size-4 text-muted-foreground" aria-hidden />
              <span>{tracking.dropArea}</span>
            </div>
            <p className="text-muted-foreground">
              For {tracking.customerName}
            </p>
            <p className="text-muted-foreground">
              {formatNPR(tracking.amountNPR)} · {tracking.paymentType}
              {tracking.riderName ? ` · Rider ${tracking.riderName}` : ""}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Status</CardTitle>
          </CardHeader>
          <CardContent>
            <LiveOrderTimeline
              orderId={tracking.orderId}
              initial={tracking.timeline}
              streamUrl={`/api/track/${token}/events`}
            />
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground">
          Powered by bSawari · Live delivery tracking
        </p>
      </main>
    </div>
  );
}
