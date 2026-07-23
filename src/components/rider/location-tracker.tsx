"use client";

import { MapPin, MapPinOff } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { updateRiderLocationAction } from "@/lib/actions/rider";

/**
 * While a delivery is active, shares the rider's live location every ~12s so
 * the admin map and customer tracking page can follow them. Renders a small
 * status chip. Stops when the delivery leaves an active state (component
 * unmounts) or the rider denies permission.
 */
export function LocationTracker() {
  const [state, setState] = useState<"idle" | "sharing" | "denied">("idle");
  const lastSent = useRef(0);

  useEffect(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      // Defer the state update out of the effect body.
      const t = setTimeout(() => setState("denied"), 0);
      return () => clearTimeout(t);
    }

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        setState("sharing");
        const now = Date.now();
        // Throttle to one push per 12s.
        if (now - lastSent.current < 12_000) return;
        lastSent.current = now;
        void updateRiderLocationAction(pos.coords.latitude, pos.coords.longitude);
      },
      () => setState("denied"),
      { enableHighAccuracy: true, maximumAge: 10_000, timeout: 20_000 },
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, []);

  return (
    <div className="flex items-center gap-2 rounded-lg border bg-card px-3 py-2 text-sm">
      {state === "denied" ? (
        <>
          <MapPinOff className="size-4 text-muted-foreground" aria-hidden />
          <span className="text-muted-foreground">
            Location off — enable it so dispatch can track this delivery.
          </span>
        </>
      ) : (
        <>
          <span className="relative flex size-2.5">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-green-500 opacity-60" />
            <span className="relative inline-flex size-2.5 rounded-full bg-green-500" />
          </span>
          <MapPin className="size-4 text-green-600 dark:text-green-400" aria-hidden />
          <span>
            {state === "sharing" ? "Sharing live location" : "Starting location…"}
          </span>
        </>
      )}
    </div>
  );
}
