"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import RideTrackingView, { type RideTracking } from "@/components/RideTrackingView";
import TrackReportForm from "@/components/TrackReportForm";
import { API_URL, POLL_MS, distanceWords, haversineKm, mapsUrl, type LatLng } from "@/lib/track";

/* Customer delivery tracking + issue reporting.

   Reached from the link in the pickup SMS: swift.seatonlogistics.com/t?c=<token>
   A ride's link (Share trip, or the SMS to someone booked for) comes here too:
   the server marks it kind "ride" and RideTrackingView shows it.
   The token is the sole credential — the end customer has no account — so this
   view shows exactly what the backend chooses to return and asks for nothing.

   A query parameter rather than a /t/[code] path because the site is a static
   export (next.config.ts sets output: "export"): a dynamic segment would need
   generateStaticParams, and tracking tokens cannot be enumerated at build time.

   Deliberately NOT an embedded map. Doing that needs either a Google Maps key
   shipped in public JavaScript (billable, and abusable by anyone who reads the
   bundle) or OpenStreetMap tiles, whose usage policy does not cover a
   commercial delivery product. Distance-to-you updating live answers the
   question people actually have — "how far away are they" — and "Open in Maps"
   hands the coordinates to the map app already on their phone. */

type Tracking = {
  kind?: undefined;
  trip_id: number;
  status: string;
  is_live: boolean;
  recipient_first_name: string | null;
  delivery_address: string;
  package_description: string | null;
  delivery_fee: string | number | null;
  product_value: string | number | null;
  is_prepaid: boolean;
  eta_mins: number | null;
  // A bundle on the road: how many stops the rider does before this one.
  // Null for a single delivery, before pickup, or from an older backend.
  deliveries_before?: number | null;
  picked_up_at: string | null;
  delivered_at: string | null;
  destination: LatLng;
  shop: { name: string };
  rider: { name: string; code: string; vehicle_type: string | null } | null;
  rider_location: (LatLng & { updated_at: string | null }) | null;
  complaint: { open: boolean; shop_name: string; rider_name: string | null; rider_code: string | null };
};

type TrackData = Tracking | RideTracking;

const STEPS = [
  { key: "accepted", label: "Rider assigned" },
  { key: "picked_up", label: "Picked up" },
  { key: "delivering", label: "On the way to you" },
  { key: "delivered", label: "Delivered" },
];

// Where each status sits on the four-step strip above.
const STEP_INDEX: Record<string, number> = {
  pending: 0, accepted: 0, picking_up: 0,
  picked_up: 1, delivering: 2, delivered: 3,
};

function money(v: string | number | null | undefined) {
  const n = typeof v === "string" ? parseFloat(v) : v ?? 0;
  return (n || 0).toFixed(2);
}

const CATEGORIES = [
  { value: "late_delivery", label: "It arrived late" },
  { value: "rider_conduct", label: "How I was treated" },
  { value: "damaged_item", label: "The item was damaged" },
  { value: "wrong_item", label: "Wrong item delivered" },
  { value: "overcharged", label: "I was overcharged" },
  { value: "other", label: "Something else" },
];

export default function TrackingView() {
  const params = useSearchParams();
  const code = (params.get("c") || "").trim();

  const [data, setData] = useState<TrackData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [showReport, setShowReport] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const load = useCallback(async () => {
    if (!code) {
      setError("This link is incomplete. Please open the full link you were sent.");
      setLoading(false);
      return;
    }
    try {
      const res = await fetch(`${API_URL}/api/track/${encodeURIComponent(code)}`);
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.message || "This tracking link is not valid.");
        setData(null);
      } else {
        setData(json.data as TrackData);
        setError(null);
      }
    } catch {
      setError("We couldn't reach Seaton Swift. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }, [code]);

  useEffect(() => { load(); }, [load]);

  // Poll only while the rider is actually moving. Once the trip is delivered
  // the picture cannot change, and polling a finished delivery is just battery
  // and data spent on someone else's behalf. A ride's link can be shared while
  // a driver is still being found, which is not live yet but will change.
  useEffect(() => {
    if (!data) return;
    const changing = data.is_live || (data.kind === "ride" && data.status === "pending");
    if (!changing) return;
    timer.current = setTimeout(load, POLL_MS);
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, [data, load]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-line border-t-brand animate-spin" />
        <p className="text-muted text-sm">Finding your trip…</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="bg-surface border border-line rounded-3xl p-8 text-center shadow-(--shadow-md)">
        <div className="w-14 h-14 rounded-full bg-brand/10 border border-brand/20 flex items-center justify-center mx-auto mb-4">
          <svg aria-hidden width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--brand)" strokeWidth="2.2" strokeLinecap="round">
            <path d="M12 8v5M12 16.5v.5" /><circle cx="12" cy="12" r="9" />
          </svg>
        </div>
        <h2 className="text-xl font-bold mb-2">Link not available</h2>
        <p className="text-muted text-sm max-w-sm mx-auto">{error}</p>
      </div>
    );
  }

  if (data.kind === "ride") return <RideTrackingView data={data} code={code} />;

  const stepIdx = STEP_INDEX[data.status] ?? 0;
  const cancelled = data.status === "cancelled";
  const delivered = data.status === "delivered";

  const distanceKm = data.rider_location
    ? haversineKm(data.rider_location, data.destination)
    : null;

  const pv = typeof data.product_value === "string" ? parseFloat(data.product_value) : data.product_value ?? 0;
  const fee = typeof data.delivery_fee === "string" ? parseFloat(data.delivery_fee) : data.delivery_fee ?? 0;
  const toPay = pv > 0 && !data.is_prepaid ? (pv || 0) + (fee || 0) : fee || 0;

  return (
    <div className="flex flex-col gap-5">

      {/* ── Status ─────────────────────────────────────────────────────────── */}
      <div className="bg-surface border border-line rounded-3xl p-6 sm:p-8 shadow-(--shadow-md)">
        <p className="text-xs text-muted font-semibold tracking-wide uppercase mb-1">
          {data.shop.name}
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
          {cancelled
            ? "This delivery was cancelled"
            : delivered
              ? "Delivered"
              : data.recipient_first_name
                ? `Hi ${data.recipient_first_name}, your order is on the way`
                : "Your order is on the way"}
        </h1>

        {!cancelled && (
          <>
            {/* Progress strip */}
            <div className="flex gap-1.5 mt-6" role="list">
              {STEPS.map((s, i) => (
                <div
                  key={s.key}
                  role="listitem"
                  aria-label={s.label}
                  className={`h-1.5 flex-1 rounded-full transition-colors ${i <= stepIdx ? "bg-brand" : "bg-line"}`}
                />
              ))}
            </div>
            <p className="text-sm font-semibold mt-3">{STEPS[stepIdx]?.label}</p>
            {data.deliveries_before != null && !delivered && (
              <p className="text-sm mt-1">
                {data.deliveries_before === 0
                  ? "Your delivery is next."
                  : `${data.deliveries_before} ${data.deliveries_before === 1 ? "delivery" : "deliveries"} before yours.`}
              </p>
            )}

            {data.is_live && distanceKm !== null && (
              <p className="text-muted text-sm mt-1">
                Your rider is about{" "}
                <span className="text-ink font-semibold">
                  {distanceWords(distanceKm)}
                </span>{" "}
                away
                {data.eta_mins ? <> · roughly {data.eta_mins} min for the whole trip</> : null}
              </p>
            )}
            {data.is_live && distanceKm === null && (
              <p className="text-muted text-sm mt-1">
                We&apos;ll show the rider&apos;s distance as soon as their location updates.
              </p>
            )}
            {data.is_live && (
              <p className="text-muted text-xs mt-3">Updating automatically every 20 seconds.</p>
            )}
          </>
        )}
      </div>

      {/* ── Rider ──────────────────────────────────────────────────────────── */}
      {data.rider && !cancelled && (
        <div className="bg-surface border border-line rounded-3xl p-6 shadow-(--shadow-md)">
          <p className="text-xs text-muted font-semibold tracking-wide uppercase mb-3">Your rider</p>
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <p className="font-bold text-lg">{data.rider.name}</p>
              {/* The same ID printed in the SMS — the customer can check the
                  person at the door is the person we dispatched. */}
              <p className="text-muted text-sm">
                ID {data.rider.code}
                {data.rider.vehicle_type ? ` · ${data.rider.vehicle_type}` : ""}
              </p>
            </div>
            {data.rider_location && data.is_live && (
              <a
                href={mapsUrl(data.rider_location)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-line hover:border-brand hover:text-brand-text rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors"
              >
                Open in Maps
              </a>
            )}
          </div>
          {/* Google Maps gets one position and never hears about the next, so
              without this a customer watches a pin that has stopped and thinks
              the rider has too. This page keeps refreshing, so the next tap
              opens the newer position. */}
          {data.rider_location && data.is_live && (
            <p className="text-muted text-xs leading-relaxed mt-3">
              Opens Google Maps at your rider&apos;s current position. The pin won&apos;t move
              with them, so come back and tap again for an update.
            </p>
          )}
        </div>
      )}

      {/* ── What to pay ────────────────────────────────────────────────────── */}
      {!cancelled && (
        <div className="bg-surface border border-line rounded-3xl p-6 shadow-(--shadow-md)">
          <p className="text-xs text-muted font-semibold tracking-wide uppercase mb-3">
            {delivered ? "Amount due on this delivery" : "Have ready for the rider"}
          </p>
          <p className="text-3xl font-bold tracking-tight">GHS {money(toPay)}</p>
          <p className="text-muted text-sm mt-1">
            {pv > 0 && data.is_prepaid
              ? `Delivery GHS ${money(fee)} · item already paid to the shop`
              : pv > 0
                ? `Item GHS ${money(pv)} + delivery GHS ${money(fee)}`
                : "Delivery fee"}
          </p>
          {data.package_description && (
            <p className="text-muted text-sm mt-4 pt-4 border-t border-line">
              <span className="text-ink font-semibold">Item: </span>{data.package_description}
            </p>
          )}
          <p className="text-muted text-sm mt-2">
            <span className="text-ink font-semibold">Delivering to: </span>{data.delivery_address}
          </p>
        </div>
      )}

      {/* ── Report an issue ────────────────────────────────────────────────── */}
      {data.complaint.open && (
        showReport ? (
          <TrackReportForm
            code={code}
            noun="delivery"
            choices={[
              ["rider", data.complaint.rider_name ? `The rider (${data.complaint.rider_name})` : "The rider"],
              // "sender", not "shop": plenty of deliveries come from a person.
              ["shop", `The sender (${data.complaint.shop_name})`],
            ]}
            categories={CATEGORIES}
            onCancel={() => setShowReport(false)}
          />
        ) : (
          <button
            onClick={() => setShowReport(true)}
            className="bg-surface border border-line hover:border-brand rounded-3xl p-6 text-left transition-colors group"
          >
            <p className="font-bold group-hover:text-brand-text transition-colors">
              Something not right?
            </p>
            <p className="text-muted text-sm mt-1">
              Report a problem with this delivery and our team will look into it.
            </p>
          </button>
        )
      )}

      <p className="text-muted text-xs text-center px-4">
        Live location stops as soon as your delivery is completed. You can still report an
        issue on this link for 7 days.
      </p>
    </div>
  );
}
