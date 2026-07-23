"use client";

import { Check, Loader2, Ban, RotateCcw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  setVendorSuspendedAction,
  verifyVendorAction,
} from "@/lib/actions/admin";

export function VendorActions({
  vendorId,
  isVerified,
  userStatus,
}: {
  vendorId: string;
  isVerified: boolean;
  userStatus: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const suspended = userStatus === "SUSPENDED";

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, ok: string) =>
    startTransition(async () => {
      const result = await fn();
      if (result.ok) {
        toast.success(ok);
        router.refresh();
      } else {
        toast.error(result.error ?? "Something went wrong.");
      }
    });

  return (
    <div className="flex flex-wrap justify-end gap-2">
      {!isVerified && !suspended && (
        <Button
          size="sm"
          variant="brand"
          disabled={isPending}
          onClick={() => run(() => verifyVendorAction(vendorId), "Vendor verified")}
        >
          {isPending ? <Loader2 className="animate-spin" /> : <Check />} Verify
        </Button>
      )}
      {suspended ? (
        <Button
          size="sm"
          variant="outline"
          disabled={isPending}
          onClick={() => run(() => setVendorSuspendedAction(vendorId, false), "Vendor reactivated")}
        >
          {isPending ? <Loader2 className="animate-spin" /> : <RotateCcw />} Reactivate
        </Button>
      ) : (
        <Button
          size="sm"
          variant="outline"
          disabled={isPending}
          className="text-destructive hover:text-destructive"
          onClick={() => run(() => setVendorSuspendedAction(vendorId, true), "Vendor suspended")}
        >
          {isPending ? <Loader2 className="animate-spin" /> : <Ban />} Suspend
        </Button>
      )}
    </div>
  );
}
