"use client";

import { useEffect, useState } from "react";

import { OrderTimeline, type TimelineEntry } from "@/components/order-timeline";
import type { OrderStatus } from "@/generated/prisma/enums";

/**
 * Wraps the static OrderTimeline and subscribes to the order's SSE stream.
 * New status events are appended live — the vendor (or admin/rider) sees the
 * delivery move without refreshing.
 */
export function LiveOrderTimeline({
  orderId,
  initial,
  streamUrl,
}: {
  orderId: string;
  initial: TimelineEntry[];
  /** Override the SSE endpoint (e.g. token-scoped public tracking). */
  streamUrl?: string;
}) {
  const [entries, setEntries] = useState<TimelineEntry[]>(initial);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const source = new EventSource(streamUrl ?? `/api/orders/${orderId}/events`);

    source.addEventListener("ready", () => setLive(true));

    source.addEventListener("status", (e) => {
      const data = JSON.parse((e as MessageEvent).data) as {
        status: OrderStatus;
        note: string | null;
        changedByName: string;
        createdAt: string;
      };
      setEntries((prev) => {
        // Dedupe by created timestamp + status in case of reconnect overlap.
        const key = `${data.status}-${data.createdAt}`;
        if (prev.some((p) => `${p.status}-${p.createdAt}` === key)) return prev;
        return [
          ...prev,
          {
            id: key,
            status: data.status,
            note: data.note,
            changedByName: data.changedByName,
            createdAt: data.createdAt,
          },
        ];
      });
    });

    source.onerror = () => setLive(false);
    return () => source.close();
  }, [orderId, streamUrl]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <span
          className={`size-2 rounded-full ${
            live ? "animate-pulse bg-green-500" : "bg-muted-foreground/40"
          }`}
        />
        {live ? "Live" : "Connecting…"}
      </div>
      <OrderTimeline entries={entries} />
    </div>
  );
}
