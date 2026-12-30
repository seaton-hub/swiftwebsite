/* Shared by the tracking link's two views: a delivery (TrackingView) and a
   ride (RideTrackingView), and by the report form both of them open. */

// Falls back to the LIVE backend, not localhost. This page is a static export
// served from swift.seatonlogistics.com to end customers on their own phones,
// where a localhost default is unreachable and surfaces as "We couldn't reach
// Seaton Swift". The env var still wins when set (e.g. a staging build); the
// URL is public (the mobile apps ship it too), so hardcoding the fallback leaks
// nothing and makes a forgotten build-time env var non-fatal.
export const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://api.seatonlogistics.com";

export const POLL_MS = 20_000;

export type LatLng = { latitude: number; longitude: number };

export function haversineKm(a: LatLng, b: LatLng) {
  const R = 6371;
  const dLat = ((b.latitude - a.latitude) * Math.PI) / 180;
  const dLon = ((b.longitude - a.longitude) * Math.PI) / 180;
  const la1 = (a.latitude * Math.PI) / 180;
  const la2 = (b.latitude * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** "850 m" under a kilometre, "3.2 km" from there. */
export const distanceWords = (km: number) =>
  km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`;

/** Google Maps at one position. The pin won't follow the vehicle. */
export const mapsUrl = (p: LatLng) =>
  `https://www.google.com/maps/search/?api=1&query=${p.latitude},${p.longitude}`;
