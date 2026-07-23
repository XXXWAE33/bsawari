"use client";

import { Bike, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { OrderStatus } from "@/generated/prisma/enums";
import {
  assignRiderAction,
  updateOrderStatusAction,
} from "@/lib/actions/admin";
import { ORDER_STATUS_LABEL } from "@/lib/orders/lifecycle";

type Rider = { id: string; name: string; vehicleType: string; activeLoad: number };

/** Admin's order cockpit: assign/reassign a rider and advance status. */
export function OrderControls({
  orderId,
  status,
  currentRiderId,
  riders,
  nextStatuses,
}: {
  orderId: string;
  status: OrderStatus;
  currentRiderId: string | null;
  riders: Rider[];
  nextStatuses: OrderStatus[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [riderId, setRiderId] = useState(currentRiderId ?? "");
  const [note, setNote] = useState("");

  const canAssign = ["ORDERED", "FAILED", "RETURNED"].includes(status);

  const assign = () => {
    if (!riderId) {
      toast.error("Pick a rider first.");
      return;
    }
    startTransition(async () => {
      const result = await assignRiderAction(orderId, riderId);
      if (result.ok) {
        toast.success("Rider assigned");
        router.refresh();
      } else {
        toast.error(result.error);
      }
    });
  };

  const setStatus = (next: OrderStatus) => {
    startTransition(async () => {
      const result = await updateOrderStatusAction(orderId, next, note);
      if (result.ok) {
        toast.success(`Marked ${ORDER_STATUS_LABEL[next].toLowerCase()}`);
        setNote("");
        router.refresh();
      } else {
        toast.error(result.error);
      }
    });
  };

  return (
    <div className="space-y-5">
      {canAssign && (
        <div className="space-y-2">
          <Label htmlFor="assign-rider" className="flex items-center gap-1.5">
            <Bike className="size-4" aria-hidden /> Assign rider
          </Label>
          <div className="flex gap-2">
            <Select value={riderId} onValueChange={setRiderId}>
              <SelectTrigger id="assign-rider" className="w-full">
                <SelectValue placeholder="Choose a rider" />
              </SelectTrigger>
              <SelectContent>
                {riders.length === 0 ? (
                  <div className="px-2 py-1.5 text-sm text-muted-foreground">
                    No active riders
                  </div>
                ) : (
                  riders.map((r) => (
                    <SelectItem key={r.id} value={r.id}>
                      {r.name} · {r.vehicleType.toLowerCase()} · {r.activeLoad}{" "}
                      active
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
            <Button variant="brand" onClick={assign} disabled={isPending}>
              {isPending && <Loader2 className="animate-spin" aria-hidden />}
              {status === "ORDERED" ? "Assign" : "Reassign"}
            </Button>
          </div>
        </div>
      )}

      {nextStatuses.length > 0 && (
        <div className="space-y-2">
          <Label htmlFor="status-note">Update status</Label>
          <Input
            id="status-note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Optional note (reason for failure, etc.)"
          />
          <div className="flex flex-wrap gap-2">
            {nextStatuses.map((s) => {
              const danger = s === "FAILED" || s === "RETURNED";
              return (
                <Button
                  key={s}
                  size="sm"
                  variant={danger ? "outline" : "brand"}
                  onClick={() => setStatus(s)}
                  disabled={isPending}
                  className={danger ? "text-destructive hover:text-destructive" : ""}
                >
                  Mark {ORDER_STATUS_LABEL[s].toLowerCase()}
                </Button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
