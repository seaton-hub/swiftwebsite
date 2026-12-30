"use client";

import { useState } from "react";

/* ─── Booking a ride, shown on the phone ──────────────────────────────────────
   Six screens of the Seaton Swift app, one per step. They are built in code
   from the app's own layout, words, colours, pictures and icons
   (assets-src/screens/make-screens.js), on real Kumasi streets from
   OpenStreetMap. When a ride screen changes in the app, change it there and
   run the script again, so the site never shows a screen the app no longer
   has. Fares are blurred: the website publishes no fares.

   The phone's frame is drawn here rather than baked into the pictures, so it
   can follow the site's theme and costs nothing to download.               */

type Screen = {
  src: string;
  alt: string;
  /** The button's label. */
  step: string;
  title: string;
  body: string;
};

const SCREENS: Screen[] = [
  {
    src: "/screens/rides/r1-ride.webp",
    alt: "The Book tab on the Ride side: the pickup set to your current location, a Where to? field, your saved places and recent trips, with cars nearby on the map",
    step: "Ride",
    title: "Open Seaton Swift and tap Ride",
    body: "At the top of the Book tab, switch from Send to Ride. The pickup is where you are, and your saved places and recent trips are ready to tap.",
  },
  {
    src: "/screens/rides/r2-where-to.webp",
    alt: "Where to? with Kumasi typed in and places to choose from, each with how far it is",
    step: "Where to",
    title: "Say where you're going",
    body: "Type the place and choose it. The pickup pin starts on the nearest road a car can stop on, and you can move it.",
  },
  {
    src: "/screens/rides/r3-choose.webp",
    alt: "The route on the map with the pickup time and drop-off time, and Choose a ride: Glide chosen, Okada and Pragya, each with its seats and how far the nearest driver is",
    step: "Choose",
    title: "Choose your ride",
    body: "Glide, Okada or Pragya. Each shows its fare and how far the nearest driver is, and the map shows when you will be picked up and dropped off.",
  },
  {
    src: "/screens/rides/r4-driver.webp",
    alt: "The driver on the way, three minutes out, with a card to check before you get in: the driver's name, photo and rating, the plate, the colour and the car",
    step: "Driver",
    title: "Check before you get in",
    body: "Follow your driver on the map. Before you get in, check their name and photo, the car, its colour and its plate. If anything doesn't match, don't get in.",
  },
  {
    src: "/screens/rides/r5-safety.webp",
    alt: "The Safety sheet: Seaton has been told, the car and where it is going, Share trip, Report a problem and Call 112",
    step: "Safety",
    title: "Share your trip",
    body: "Tap Safety and our team is told at once. Share a live link by WhatsApp or SMS, report a problem, or call 112 from the same place.",
  },
  {
    src: "/screens/rides/r6-arrived.webp",
    alt: "You've arrived: pay the driver in cash, the route and the trip, and five stars to rate the driver",
    step: "Pay",
    title: "Pay cash and rate",
    body: "Pay the driver in cash at the end of the ride, then rate it. Your rating is private: drivers never see who left it.",
  },
];

/** One phone: a drawn frame around the screen. */
function PhoneFrame({ src, alt, width }: { src: string; alt: string; width: number }) {
  return (
    <div
      className="relative shrink-0 rounded-[2.5rem] bg-[#0B0B0C] dark:bg-[#2A2A2E] p-[5px] ring-1 ring-black/10 dark:ring-white/15"
      style={{ width, boxShadow: "var(--shadow-md)" }}
    >
      <div className="relative overflow-hidden rounded-[2.2rem] bg-[#111111]">
        {/* 720 x 1564: a 360-point Android phone at 2x. A plain img: the
            site is a static export, so next/image would not resize it. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} width={720} height={1564} loading="lazy" decoding="async" className="block w-full h-auto" />
      </div>
      {/* The power button and the volume rocker. In dark mode the frame is
          lighter, or it disappears into the page. */}
      <span className="absolute right-[-2px] top-[22%] w-[3px] h-[9%] rounded-r bg-[#2A2A2C] dark:bg-[#45454B]" aria-hidden />
      <span className="absolute right-[-2px] top-[34%] w-[3px] h-[13%] rounded-r bg-[#2A2A2C] dark:bg-[#45454B]" aria-hidden />
    </div>
  );
}

export default function RideShowcase() {
  const [active, setActive] = useState(0);
  const screen = SCREENS[active];

  return (
    <div className="grid lg:grid-cols-[1fr_auto] gap-10 lg:gap-16 items-center max-w-5xl mx-auto">
      <div className="min-w-0 order-2 lg:order-1">
        {/* Steps, numbered because they happen in this order. */}
        <div className="flex flex-wrap gap-2 mb-8" role="group" aria-label="Steps">
          {SCREENS.map((s, i) => {
            const on = i === active;
            return (
              <button
                key={s.src}
                type="button"
                onClick={() => setActive(i)}
                aria-pressed={on}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 min-h-11 text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] ${
                  on
                    ? "border-brand/40 bg-brand/10 text-brand-text font-semibold"
                    : "border-line text-muted hover:text-ink hover:bg-surface-hover"
                }`}
              >
                <span className="tabular-nums text-[12px] opacity-70">{i + 1}</span>
                {s.step}
              </button>
            );
          })}
        </div>

        {/* Read out when a step is chosen: the button changes only this text. */}
        <div aria-live="polite">
          <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-3 text-balance">{screen.title}</h3>
          <p className="text-muted text-[15.5px] leading-relaxed max-w-[54ch]">{screen.body}</p>
        </div>
      </div>

      <div className="order-1 lg:order-2 flex flex-col items-center">
        {/* All six are stacked and faded rather than swapped, so all are
            fetched with the page and a tap shows the next at once. The first
            sits in the flow and sets the height. */}
        <div className="relative">
          {SCREENS.map((s, i) => (
            <div
              key={s.src}
              aria-hidden={i !== active}
              className={`transition-opacity duration-300 motion-reduce:transition-none ${i === 0 ? "relative" : "absolute inset-0"} ${
                i === active ? "opacity-100" : "opacity-0 pointer-events-none"
              }`}
            >
              <PhoneFrame src={s.src} alt={s.alt} width={280} />
            </div>
          ))}
        </div>
        {/* The streets in the pictures are OpenStreetMap data, whose licence
            asks for this credit wherever they are shown (Richmond, 30 Dec 2026). */}
        <p className="mt-3 text-[11px] text-muted">Map data &copy; OpenStreetMap contributors</p>
      </div>
    </div>
  );
}
