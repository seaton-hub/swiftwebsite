"use client";

import { useState } from "react";
import TrackReportForm, { type ReportCategory } from "@/components/TrackReportForm";
import { distanceWords, haversineKm, mapsUrl, type LatLng } from "@/lib/track";

/* A ride on the tracking link (rides 1.3.0).

   Two people open this page: whoever the passenger sent it to with Share trip,
   and the passenger themselves when someone else booked for them (the SMS sent
   when a driver accepts). So it speaks of the passenger by first name and
   never says "you".

   It shows only what trackingController returns for a ride: the passenger's
   first name, the pickup and drop-off, the driver's first name and initial,
   their rating, the vehicle and its plate, and the vehicle's position while
   the ride is on. No phone numbers and no photos: a link can be forwarded to
   anyone. No fare either. */

export type RideTracking = {
  kind: "ride";
  trip_id: number;
  status: string;
  is_live: boolean;
  passenger_first_name: string | null;
  pickup_address: string | null;
  dropoff_address: string | null;
  ride_mins: number | null;
  picked_up_at: string | null;
  delivered_at: string | null;
  destination: LatLng;
  driver: {
    name: string | null;
    rating: number | null;
    vehicle: string | null;
    make: string | null;
    model: string | null;
    colour: string | null;
    plate: string | null;
  } | null;
  driver_location: (LatLng & { updated_at: string | null }) | null;
  complaint: { open: boolean; rider_name: string | null; rider_code: string | null };
};

const STEPS = [
  { key: "accepted", label: "Driver on the way" },
  { key: "picking_up", label: "Driver arrived" },
  { key: "picked_up", label: "On the ride" },
  { key: "delivered", label: "Ride ended" },
];

// Where each status sits on the strip. Finding a driver (pending) lights none.
const STEP_INDEX: Record<string, number> = {
  accepted: 0, picking_up: 1, picked_up: 2, delivering: 2, delivered: 3,
};

// What a report can be about on a ride. The server knows rider_conduct,
// late_delivery and overcharged; anything else is kept as "other".
const RIDE_CATEGORIES: ReportCategory[] = [
  { value: "rider_conduct", label: "Unsafe driving or behaviour" },
  { value: "late_delivery", label: "The driver came late" },
  { value: "overcharged", label: "Asked to pay more than the app showed" },
  { value: "other", label: "Something else" },
];

/** "Silver Toyota Corolla" for a car; "Okada" or "Pragya" (plate only) otherwise. */
function vehicleWords(d: NonNullable<RideTracking["driver"]>) {
  if (d.vehicle === "okada") return "Okada";
  if (d.vehicle === "pragya") return "Pragya";
  const car = [d.colour, d.make, d.model].filter(Boolean).join(" ");
  return car || "Car";
}

/** 14:05, in Ghana time wherever the link is opened. */
const clock = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Accra" })
    : null;

export default function RideTrackingView({ data, code }: { data: RideTracking; code: string }) {
  const [showReport, setShowReport] = useState(false);

  const first = (data.passenger_first_name || "").trim() || null;
  const cancelled = data.status === "cancelled";
  const ended = data.status === "delivered";
  const finding = data.status === "pending";
  const beforeGettingIn = data.status === "accepted" || data.status === "picking_up";
  const onRide = data.status === "picked_up" || data.status === "delivering";
  const stepIdx = STEP_INDEX[data.status] ?? -1;
  const d = data.driver;

  const headline = cancelled
    ? "This ride was cancelled"
    : ended
      ? first ? `${first}'s ride has ended` : "The ride has ended"
      : onRide
        ? first ? `${first} is on the way` : "On the way"
        : data.status === "picking_up"
          ? first ? `${first}'s driver has arrived` : "The driver has arrived"
          : data.status === "accepted"
            ? first ? `${first}'s driver is on the way` : "The driver is on the way"
            : first ? `Finding a driver for ${first}` : "Finding a driver";

  // How far the vehicle is from the drop-off: only while the ride is on, the
  // one stretch the link knows both ends of.
  const kmLeft = onRide && data.driver_location ? haversineKm(data.driver_location, data.destination) : null;

  const started = clock(data.picked_up_at);
  const endedAt = clock(data.delivered_at);
  const driverName = d?.name || data.complaint.rider_name;
  // "Started at 14:05 · about 12 min ride"; the estimate goes once it has ended.
  const mins = data.ride_mins && !ended && !cancelled ? data.ride_mins : null;
  const tripLine = [
    started ? `Started at ${started}` : null,
    mins ? `${started ? "about" : "About"} ${mins} min ride` : null,
  ].filter(Boolean).join(" · ");

  return (
    <div className="flex flex-col gap-5">

      {/* ── Status ─────────────────────────────────────────────────────────── */}
      <div className="bg-surface border border-line rounded-3xl p-6 sm:p-8 shadow-(--shadow-md)">
        <p className="text-xs text-muted font-semibold tracking-wide uppercase mb-1">Seaton Swift ride</p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-balance">{headline}</h1>

        {!cancelled && (
          <>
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
            {STEPS[stepIdx] && <p className="text-sm font-semibold mt-3">{STEPS[stepIdx].label}</p>}

            {finding && (
              <p className="text-muted text-sm mt-3">We&apos;re asking drivers near the pickup.</p>
            )}
            {data.status === "picking_up" && (
              <p className="text-muted text-sm mt-1">The driver is waiting at the pickup.</p>
            )}
            {onRide && kmLeft !== null && (
              <p className="text-muted text-sm mt-1">
                About <span className="text-ink font-semibold">{distanceWords(kmLeft)}</span> from the drop-off
              </p>
            )}
            {onRide && kmLeft === null && (
              <p className="text-muted text-sm mt-1">
                We&apos;ll show how far it is to the drop-off as soon as the vehicle&apos;s position updates.
              </p>
            )}
            {ended && endedAt && <p className="text-muted text-sm mt-1">Ended at {endedAt}</p>}
            {(data.is_live || finding) && (
              <p className="text-muted text-xs mt-3">Updating automatically every 20 seconds.</p>
            )}
          </>
        )}
      </div>

      {/* ── Driver and vehicle ─────────────────────────────────────────────── */}
      {d && !cancelled && (
        <div className="bg-surface border border-line rounded-3xl p-6 shadow-(--shadow-md)">
          <p className="text-xs text-muted font-semibold tracking-wide uppercase mb-3">
            {beforeGettingIn ? "Check before getting in" : "Driver and vehicle"}
          </p>
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="min-w-0">
              <p className="font-bold text-lg">
                {d.name || "Your driver"}
                {d.rating ? (
                  <span className="text-muted text-sm font-semibold ml-2 whitespace-nowrap">
                    <span aria-hidden>★</span> {d.rating.toFixed(1)}
                    <span className="sr-only"> stars</span>
                  </span>
                ) : null}
              </p>
              <p className="text-muted text-sm">{vehicleWords(d)}</p>
            </div>
            {d.plate && (
              <p
                aria-label={`Number plate ${d.plate}`}
                className="shrink-0 border-2 border-ink/80 rounded-lg px-3 py-1.5 font-bold text-lg tracking-[0.06em] uppercase tabular-nums bg-canvas"
              >
                {d.plate}
              </p>
            )}
          </div>

          {beforeGettingIn && (
            <p className="text-muted text-sm mt-4 pt-4 border-t border-line">
              If the driver, the vehicle or the plate don&apos;t match, don&apos;t get in.
            </p>
          )}

          {data.driver_location && data.is_live && (
            <>
              <a
                href={mapsUrl(data.driver_location)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-line hover:border-brand hover:text-brand-text rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors mt-4"
              >
                See the vehicle in Maps
              </a>
              {/* Google Maps gets one position and never hears about the next,
                  so say so: this page refreshes, the pin there does not. */}
              <p className="text-muted text-xs leading-relaxed mt-3">
                Opens Google Maps where the vehicle is now. The pin won&apos;t move with it,
                so come back and tap again for an update.
              </p>
            </>
          )}
        </div>
      )}

      {/* ── The trip ───────────────────────────────────────────────────────── */}
      <div className="bg-surface border border-line rounded-3xl p-6 shadow-(--shadow-md)">
        <p className="text-xs text-muted font-semibold tracking-wide uppercase mb-3">The trip</p>
        <dl className="text-sm flex flex-col gap-3">
          <div className="flex gap-3">
            <dt className="w-12 shrink-0 text-muted font-semibold">From</dt>
            <dd className="min-w-0 break-words">{data.pickup_address || "The pickup"}</dd>
          </div>
          <div className="flex gap-3">
            <dt className="w-12 shrink-0 text-muted font-semibold">To</dt>
            <dd className="min-w-0 break-words">{data.dropoff_address || "The drop-off"}</dd>
          </div>
        </dl>
        {tripLine && (
          <p className="text-muted text-sm mt-4 pt-4 border-t border-line">{tripLine}</p>
        )}
      </div>

      {/* ── Emergency ──────────────────────────────────────────────────────── */}
      {!cancelled && !ended && (
        <div className="bg-surface border border-line rounded-3xl p-6 shadow-(--shadow-md) flex items-center justify-between gap-4 flex-wrap">
          <div className="min-w-0">
            <p className="font-bold">In an emergency</p>
            <p className="text-muted text-sm mt-1">If you think someone is in danger, call 112.</p>
          </div>
          <a
            href="tel:112"
            className="inline-flex items-center justify-center bg-danger hover:bg-danger-hover text-white font-semibold rounded-xl px-5 py-2.5 text-sm transition-colors"
          >
            Call 112
          </a>
        </div>
      )}

      {/* ── Report a problem ───────────────────────────────────────────────── */}
      {data.complaint.open && driverName && (
        showReport ? (
          <TrackReportForm
            code={code}
            noun="ride"
            choices={[["rider", `The driver (${driverName})`]]}
            categories={RIDE_CATEGORIES}
            onCancel={() => setShowReport(false)}
          />
        ) : (
          <button
            onClick={() => setShowReport(true)}
            className="bg-surface border border-line hover:border-brand rounded-3xl p-6 text-left transition-colors group"
          >
            <p className="font-bold group-hover:text-brand-text transition-colors">Something not right?</p>
            <p className="text-muted text-sm mt-1">Report a problem with this ride and our team will look into it.</p>
          </button>
        )
      )}

      <p className="text-muted text-xs text-center px-4">
        The vehicle&apos;s position shows only while the ride is on. You can report a problem
        on this link for 7 days.
      </p>
    </div>
  );
}
