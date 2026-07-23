"use client";

import { APIProvider, AdvancedMarker, Map } from "@vis.gl/react-google-maps";
import { Bike, MapPin } from "lucide-react";
import Link from "next/link";

import type { MapDelivery, MapRider } from "@/lib/data/admin";

const KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
const KATHMANDU = { lat: 27.7172, lng: 85.324 };

/** Admin overview: every active drop-off and live rider on one map. */
export function LiveMap({
  deliveries,
  riders,
}: {
  deliveries: MapDelivery[];
  riders: MapRider[];
}) {
  if (!KEY) {
    return (
      <div className="space-y-4">
        <div className="flex aspect-[16/9] flex-col items-center justify-center gap-2 rounded-xl border bg-muted text-center text-muted-foreground">
          <MapPin className="size-8" aria-hidden />
          <p className="max-w-sm px-6 text-sm">
            Add <code className="rounded bg-background px-1">NEXT_PUBLIC_GOOGLE_MAPS_API_KEY</code>{" "}
            to render the live map. Active deliveries and riders are listed below
            either way.
          </p>
        </div>
        <FallbackList deliveries={deliveries} riders={riders} />
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border">
      <APIProvider apiKey={KEY}>
        <Map
          defaultCenter={KATHMANDU}
          defaultZoom={12}
          mapId="bsawari-live"
          gestureHandling="greedy"
          disableDefaultUI
          style={{ width: "100%", aspectRatio: "16 / 9" }}
        >
          {deliveries.map((d) => (
            <AdvancedMarker
              key={d.orderId}
              position={{ lat: d.dropLat, lng: d.dropLng }}
              title={`${d.orderNo} · ${d.customerName}`}
            >
              <span className="grid size-7 place-items-center rounded-full bg-brand text-brand-foreground shadow">
                <MapPin className="size-3.5" />
              </span>
            </AdvancedMarker>
          ))}
          {riders.map((r) => (
            <AdvancedMarker
              key={r.riderId}
              position={{ lat: r.lat, lng: r.lng }}
              title={`${r.name} · ${r.activeLoad} active`}
            >
              <span className="grid size-7 place-items-center rounded-full bg-foreground text-background shadow ring-2 ring-background">
                <Bike className="size-3.5" />
              </span>
            </AdvancedMarker>
          ))}
        </Map>
      </APIProvider>
    </div>
  );
}

function FallbackList({
  deliveries,
  riders,
}: {
  deliveries: MapDelivery[];
  riders: MapRider[];
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="rounded-xl border p-4">
        <h2 className="mb-2 flex items-center gap-2 font-semibold">
          <MapPin className="size-4 text-brand" /> Active deliveries (
          {deliveries.length})
        </h2>
        <ul className="space-y-1 text-sm">
          {deliveries.map((d) => (
            <li key={d.orderId}>
              <Link href={`/admin/orders/${d.orderId}`} className="hover:underline">
                <span className="font-mono">{d.orderNo}</span> · {d.customerName}
              </Link>
            </li>
          ))}
          {deliveries.length === 0 && (
            <li className="text-muted-foreground">None in transit.</li>
          )}
        </ul>
      </div>
      <div className="rounded-xl border p-4">
        <h2 className="mb-2 flex items-center gap-2 font-semibold">
          <Bike className="size-4" /> Riders sharing location ({riders.length})
        </h2>
        <ul className="space-y-1 text-sm">
          {riders.map((r) => (
            <li key={r.riderId}>
              {r.name} · {r.activeLoad} active
            </li>
          ))}
          {riders.length === 0 && (
            <li className="text-muted-foreground">No live locations yet.</li>
          )}
        </ul>
      </div>
    </div>
  );
}
