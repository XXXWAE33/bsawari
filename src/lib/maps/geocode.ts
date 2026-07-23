import "server-only";

import { KATHMANDU } from "@/lib/nepal";

export type LatLng = { lat: number; lng: number };

const KEY = () => process.env.GOOGLE_MAPS_API_KEY;

/**
 * Geocodes a Nepali address to coordinates via the Google Geocoding API.
 * Returns null if no key is configured or the address can't be resolved —
 * order creation tolerates a null drop-off and the map degrades gracefully.
 */
export async function geocodeAddress(parts: {
  tole?: string | null;
  municipality?: string | null;
  district?: string | null;
  province?: string | null;
}): Promise<LatLng | null> {
  const key = KEY();
  if (!key) return null;

  const address = [
    parts.tole,
    parts.municipality,
    parts.district,
    parts.province,
    "Nepal",
  ]
    .filter(Boolean)
    .join(", ");

  try {
    const url = new URL("https://maps.googleapis.com/maps/api/geocode/json");
    url.searchParams.set("address", address);
    url.searchParams.set("region", "np");
    url.searchParams.set("key", key);

    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      status: string;
      results: { geometry: { location: LatLng } }[];
    };
    if (data.status !== "OK" || !data.results[0]) return null;
    return data.results[0].geometry.location;
  } catch (error) {
    console.error("Geocoding failed:", error);
    return null;
  }
}

export type DirectionsResult = {
  distanceText: string;
  durationText: string;
  /** Encoded polyline for drawing the route. */
  polyline: string;
};

/** Pickup → drop-off route with distance + ETA. Null without a key/route. */
export async function getDirections(
  origin: LatLng,
  destination: LatLng,
): Promise<DirectionsResult | null> {
  const key = KEY();
  if (!key) return null;

  try {
    const url = new URL("https://maps.googleapis.com/maps/api/directions/json");
    url.searchParams.set("origin", `${origin.lat},${origin.lng}`);
    url.searchParams.set("destination", `${destination.lat},${destination.lng}`);
    url.searchParams.set("region", "np");
    url.searchParams.set("key", key);

    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      status: string;
      routes: {
        overview_polyline: { points: string };
        legs: {
          distance: { text: string };
          duration: { text: string };
        }[];
      }[];
    };
    const route = data.routes[0];
    if (data.status !== "OK" || !route) return null;
    return {
      distanceText: route.legs[0].distance.text,
      durationText: route.legs[0].duration.text,
      polyline: route.overview_polyline.points,
    };
  } catch (error) {
    console.error("Directions failed:", error);
    return null;
  }
}

export const DEFAULT_CENTER = KATHMANDU;
export const MAPS_ENABLED = () =>
  !!process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
