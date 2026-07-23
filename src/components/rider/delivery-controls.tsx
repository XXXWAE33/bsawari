"use client";

import {
  Camera,
  Check,
  CircleCheck,
  Loader2,
  PackageCheck,
  Navigation,
  XCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { OrderStatus } from "@/generated/prisma/enums";
import {
  acceptDeliveryAction,
  riderUpdateStatusAction,
  uploadDeliveryProofAction,
} from "@/lib/actions/rider";

const STATUS_META: Partial<
  Record<OrderStatus, { label: string; icon: typeof Check }>
> = {
  PICKED_UP: { label: "Picked up", icon: PackageCheck },
  EN_ROUTE: { label: "Start en route", icon: Navigation },
  DELIVERED: { label: "Mark delivered", icon: CircleCheck },
};

export function RiderDeliveryControls({
  orderId,
  status,
  accepted,
  nextStatuses,
  hasProof,
}: {
  orderId: string;
  status: OrderStatus;
  accepted: boolean;
  nextStatuses: OrderStatus[];
  hasProof: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [showFail, setShowFail] = useState(false);
  const [reason, setReason] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const refresh = () => router.refresh();

  const accept = () =>
    startTransition(async () => {
      const r = await acceptDeliveryAction(orderId);
      if (r.ok) {
        toast.success("Delivery accepted");
        refresh();
      } else toast.error(r.error);
    });

  const setStatus = (next: OrderStatus, note?: string) =>
    startTransition(async () => {
      const r = await riderUpdateStatusAction(orderId, next, note);
      if (r.ok) {
        toast.success("Status updated");
        setShowFail(false);
        setReason("");
        refresh();
      } else toast.error(r.error);
    });

  const uploadProof = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.set("file", file);
      const r = await uploadDeliveryProofAction(orderId, fd);
      if (r.ok) {
        toast.success("Proof uploaded");
        refresh();
      } else toast.error(r.error);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  // Accept gate: rider acknowledges before moving the delivery.
  if (status === "ASSIGNED" && !accepted) {
    return (
      <Button size="lg" variant="brand" className="w-full" onClick={accept} disabled={isPending}>
        {isPending ? <Loader2 className="animate-spin" /> : <Check />}
        Accept delivery
      </Button>
    );
  }

  const positive = nextStatuses.filter((s) => STATUS_META[s]);
  const canFail = nextStatuses.includes("FAILED") || nextStatuses.includes("RETURNED");

  return (
    <div className="space-y-3">
      {status === "DELIVERED" && (
        <div className="space-y-2">
          {hasProof ? (
            <p className="flex items-center gap-2 text-sm text-green-700 dark:text-green-400">
              <Check className="size-4" /> Delivery proof uploaded
            </p>
          ) : (
            <Button
              variant="outline"
              className="w-full"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
            >
              {uploading ? <Loader2 className="animate-spin" /> : <Camera />}
              Add delivery proof photo
            </Button>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="sr-only"
            onChange={(e) => uploadProof(e.target.files)}
          />
        </div>
      )}

      {positive.map((s) => {
        const meta = STATUS_META[s]!;
        const Icon = meta.icon;
        return (
          <Button
            key={s}
            size="lg"
            variant="brand"
            className="w-full"
            onClick={() => setStatus(s)}
            disabled={isPending}
          >
            {isPending ? <Loader2 className="animate-spin" /> : <Icon />}
            {meta.label}
          </Button>
        );
      })}

      {canFail && !showFail && (
        <Button
          variant="outline"
          className="w-full text-destructive hover:text-destructive"
          onClick={() => setShowFail(true)}
          disabled={isPending}
        >
          <XCircle /> Report a problem
        </Button>
      )}

      {showFail && (
        <div className="space-y-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3">
          <Label htmlFor="fail-reason">What went wrong?</Label>
          <Input
            id="fail-reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Customer unreachable, wrong address…"
          />
          <div className="flex flex-wrap gap-2">
            {nextStatuses.includes("FAILED") && (
              <Button
                size="sm"
                variant="destructive"
                className="bg-destructive text-white hover:bg-destructive/90"
                disabled={isPending || !reason.trim()}
                onClick={() => setStatus("FAILED", reason)}
              >
                Failed
              </Button>
            )}
            {nextStatuses.includes("RETURNED") && (
              <Button
                size="sm"
                variant="outline"
                disabled={isPending || !reason.trim()}
                onClick={() => setStatus("RETURNED", reason)}
              >
                Returned to shop
              </Button>
            )}
            <Button size="sm" variant="ghost" onClick={() => setShowFail(false)}>
              Cancel
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
