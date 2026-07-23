"use client";

import { Check, Loader2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  approveProductAction,
  rejectProductAction,
} from "@/lib/actions/admin";

export function ProductApprovalActions({
  productId,
  productName,
}: {
  productId: string;
  productName: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [rejectOpen, setRejectOpen] = useState(false);
  const [reason, setReason] = useState("");

  const approve = () => {
    startTransition(async () => {
      const result = await approveProductAction(productId);
      if (result.ok) {
        toast.success("Product approved", { description: productName });
        router.refresh();
      } else {
        toast.error(result.error);
      }
    });
  };

  const reject = () => {
    startTransition(async () => {
      const result = await rejectProductAction(productId, reason);
      if (result.ok) {
        toast.success("Product rejected", { description: "Vendor notified." });
        setRejectOpen(false);
        setReason("");
        router.refresh();
      } else {
        toast.error(result.error);
      }
    });
  };

  return (
    <>
      <div className="flex gap-2">
        <Button size="sm" variant="brand" onClick={approve} disabled={isPending}>
          <Check /> Approve
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => setRejectOpen(true)}
          disabled={isPending}
          className="text-destructive hover:text-destructive"
        >
          <X /> Reject
        </Button>
      </div>

      <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject “{productName}”?</DialogTitle>
            <DialogDescription>
              The vendor sees this reason on their product so they can fix and
              resubmit.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="reject-reason">Reason</Label>
            <Textarea
              id="reject-reason"
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Photos are stock images, please upload real product photos."
            />
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setRejectOpen(false)} disabled={isPending}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={reject}
              disabled={isPending || reason.trim().length < 5}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              {isPending && <Loader2 className="animate-spin" aria-hidden />}
              Reject &amp; notify
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
