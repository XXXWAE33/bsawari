"use client";

import {
  APIProvider,
  AdvancedMarker,
  Map,
  useMap,
} from "@vis.gl/react-google-maps";
import { MapPin, Store } from "lucide-react";
import { useEffect } from "react";

type LatLng = { lat: number; lng: number };

const KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
const KATHMANDU = { lat: 27.7172, lng: 85.324 };

/** Decodes a Google encoded polyline into LatLng points. */
function decodePolyline(encoded: string): LatLng[] {
  const points: LatLng[] = [];
  let index = 0;
  let lat = 0;
  let lng = 0;
  while (index < encoded.length) {
    let result = 0;
    let shift = 0;
    let b: number;
    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    lat += result & 1 ? ~(result >> 1) : result >> 1;
    result = 0;
    shift = 0;
    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    lng += result & 1 ? ~(result >> 1) : result >> 1;
    points.push({ lat: lat / 1e5, lng: lng / 1e5 });
  }
  return points;
}

function RouteLine({
  polyline,
  pickup,
  drop,
}: {
  polyline?: string | null;
  pickup?: LatLng | null;
  drop?: LatLng | null;
}) {
  const map = useMap();

  useEffect(() => {
    if (!map || typeof google === "undefined") return;

    const path = polyline
      ? decodePolyline(polyline)
      : [pickup, drop].filter(Boolean as unknown as (v: LatLng | null | undefined) => v is LatLng);
    if (path.length < 2) return;

    const line = new google.maps.Polyline({
      path,
      strokeColor: "#10B981",
      strokeWeight: 4,
      strokeOpacity: 0.9,
    });
    line.setMap(map);

    const bounds = new google.maps.LatLngBounds();
    path.forEach((p) => bounds.extend(p));
    map.fitBounds(bounds, 64);

    return () => line.setMap(null);
  }, [map, polyline, pickup, drop]);

  return null;
}

function MapPlaceholder({ label }: { label: string }) {
  return (
    <div className="flex aspect-[16/10] flex-col items-center justify-center gap-2 rounded-xl bg-muted text-center text-muted-foreground">
      <MapPin className="size-7" aria-hidden />
      <p className="px-6 text-sm">{label}</p>
    </div>
  );
}

export function DeliveryMap({
  pickup,
  drop,
  polyline,
  distanceText,
  durationText,
}: {
  pickup?: LatLng | null;
  drop?: LatLng | null;
  polyline?: string | null;
  distanceText?: string | null;
  durationText?: string | null;
}) {
  if (!KEY) {
    return (
      <MapPlaceholder label="Add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to see the live route map." />
    );
  }
  if (!pickup && !drop) {
    return <MapPlaceholder label="Location not available for this delivery yet." />;
  }

  const center = drop ?? pickup ?? KATHMANDU;

  return (
    <div className="space-y-2">
      <div className="overflow-hidden rounded-xl border">
        <APIProvider apiKey={KEY}>
          <Map
            defaultCenter={center}
            defaultZoom={13}
            mapId="bsawari-delivery"
            gestureHandling="greedy"
            disableDefaultUI
            style={{ width: "100%", aspectRatio: "16 / 10" }}
          >
            {pickup && (
              <AdvancedMarker position={pickup} title="Pickup">
                <span className="grid size-8 place-items-center rounded-full bg-foreground text-background shadow">
                  <Store className="size-4" />
                </span>
              </AdvancedMarker>
            )}
            {drop && (
              <AdvancedMarker position={drop} title="Drop-off">
                <span className="grid size-8 place-items-center rounded-full bg-brand text-brand-foreground shadow">
                  <MapPin className="size-4" />
                </span>
              </AdvancedMarker>
            )}
            <RouteLine polyline={polyline} pickup={pickup} drop={drop} />
          </Map>
        </APIProvider>
      </div>
      {(distanceText || durationText) && (
        <p className="text-sm text-muted-foreground">
          {[distanceText, durationText].filter(Boolean).join(" · ")}
        </p>
      )}
    </div>
  );
}
