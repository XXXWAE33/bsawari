import { Check } from "lucide-react";

import type { OrderStatus } from "@/generated/prisma/enums";
import { ORDER_STATUS_LABEL } from "@/lib/orders/lifecycle";
import { formatDateTime, formatRelative } from "@/lib/format";
import { cn } from "@/lib/utils";

export type TimelineEntry = {
  id: string;
  status: OrderStatus;
  note: string | null;
  changedByName: string;
  createdAt: string;
};

const DOT_COLOR: Record<OrderStatus, string> = {
  ORDERED: "bg-amber-500",
  ASSIGNED: "bg-blue-500",
  PICKED_UP: "bg-blue-500",
  EN_ROUTE: "bg-blue-500",
  DELIVERED: "bg-green-600",
  FAILED: "bg-red-500",
  RETURNED: "bg-red-500",
};

/**
 * The shared status timeline. Newest at the top. This is the same history
 * vendor, admin and rider all read from — in Pivot 4 it streams live.
 */
export function OrderTimeline({ entries }: { entries: TimelineEntry[] }) {
  const ordered = [...entries].reverse(); // newest first

  return (
    <ol className="relative space-y-5">
      {ordered.map((e, i) => (
        <li key={e.id} className="flex gap-3.5">
          <div className="flex flex-col items-center">
            <span
              className={cn(
                "grid size-6 shrink-0 place-items-center rounded-full text-white",
                DOT_COLOR[e.status],
              )}
            >
              {i === 0 ? (
                <span className="size-2 rounded-full bg-white" />
              ) : (
                <Check className="size-3.5" aria-hidden />
              )}
            </span>
            {i < ordered.length - 1 && (
              <span className="mt-1 w-px flex-1 bg-border" />
            )}
          </div>
          <div className="-mt-0.5 pb-1">
            <p className="text-sm font-medium">
              {ORDER_STATUS_LABEL[e.status]}
            </p>
            {e.note && (
              <p className="mt-0.5 text-sm text-muted-foreground">{e.note}</p>
            )}
            <p className="mt-0.5 text-xs text-muted-foreground">
              {e.changedByName} ·{" "}
              <time dateTime={e.createdAt} title={formatDateTime(e.createdAt)}>
                {formatRelative(e.createdAt)}
              </time>
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
