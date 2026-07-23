"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";

import { Switch } from "@/components/ui/switch";
import { setRiderSelfActiveAction } from "@/lib/actions/rider";

export function AvailabilityToggle({ isActive }: { isActive: boolean }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const toggle = (next: boolean) =>
    startTransition(async () => {
      const r = await setRiderSelfActiveAction(next);
      if (r.ok) {
        toast.success(next ? "You're online" : "You're offline");
        router.refresh();
      } else toast.error(r.error);
    });

  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border bg-card p-4">
      <div>
        <p className="font-medium">Available for deliveries</p>
        <p className="text-sm text-muted-foreground">
          {isActive
            ? "You can be assigned new deliveries."
            : "You won't receive new assignments."}
        </p>
      </div>
      <Switch
        checked={isActive}
        onCheckedChange={toggle}
        disabled={isPending}
        aria-label="Toggle availability"
      />
    </div>
  );
}
