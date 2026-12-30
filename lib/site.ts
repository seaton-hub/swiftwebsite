/* ────────────────────────────────────────────────────────────────────────────
   Single source of truth for site-wide facts.

   ⚠️ NO FARE FIGURES ON THE WEBSITE — deliberate.
   Delivery prices are dynamic: they vary with distance, service type, live
   demand/surge, pricing zone, time of day and weather. Publishing a base fare
   or a per-km rate would date instantly and contradict what the app quotes, so
   the site explains HOW a price is formed and points people to the app for the
   exact amount. Do not reintroduce GHS amounts here.

   Commission percentages ARE published: they are a contractual promise to
   riders (and are stated in the Terms of Service), not a market price.
   They mirror `commission_rate` / `carry_commission_rate` / `move_commission_rate`
   in backend/src/models/createTables.js.
──────────────────────────────────────────────────────────────────────────── */

/* Email is the ONLY contact channel published on this site — deliberate.
   No phone number, no WhatsApp, no `tel:` links anywhere. If you are adding a
   way for people to reach us, it is an address on seatonlogistics.com or it
   does not ship.

   These are real Zoho mailboxes on the domain and both RECEIVE mail. (Resend
   still handles transactional sending from noreply@ — that is send-only and is
   unrelated to the addresses below.) */
export const GENERAL_EMAIL = "hello@seatonlogistics.com";
export const SUPPORT_EMAIL = "support@seatonlogistics.com";

/* Where the business is. Shown in the footer on every page, on /contact, in the
   contact section of each policy, and in the Organization structured data
   (lib/seo.ts), so all of them read from here and cannot drift apart. The
   digital address is the GhanaPost GPS code. No company registration number,
   on purpose. */
export const ADDRESS = {
  area: "Dichemso",
  landmark: "Next to Land and Homes Consult",
  city: "Kumasi",
  region: "Ashanti Region",
  country: "Ghana",
  digital: "AK-009-6731",
};

/* ── The two apps ──────────────────────────────────────────────────────────
   There are TWO products, not one, and the site used to have a single
   "Download the app" button for both. A shop owner and a rider need different
   downloads, so every store link on this site now names which app it is.

   Both apps are public on Google Play (confirmed 7 Oct 2026), so both flags
   are on.
   They stay as flags because a listing can be pulled or suspended: switching
   one off brings back the "coming soon" note everywhere at once, which beats a
   badge that leads to a 404.

   The QR codes in public/ deliberately do NOT encode these URLs. They point at
   /download on our own domain, so a printed sticker keeps working when a store
   link changes, and one code serves iPhone and Android alike. */

const RIDER_ON_PLAY = true;
const SHOP_ON_PLAY = true;

const playUrl = (pkg: string) => `https://play.google.com/store/apps/details?id=${pkg}`;

export type AppKey = "rider" | "shop";

export interface StoreApp {
  key: AppKey;
  /** The name as it appears on the store listing. */
  name: string;
  audience: string;
  blurb: string;
  ios: string;
  /** null while the Play listing is not public. */
  android: string | null;
  androidPackage: string;
  /** Printable code that lands on /download anchored at this app. */
  qr: string;
}

// Renamed 29 Dec 2026: the merchant app (shops and passengers) is Seaton Swift,
// the rider app (riders and drivers) is Seaton Pro. Store ids, bundle ids and
// Play packages are unchanged; Apple reads the id, not the words in the link.
export const APPS: Record<AppKey, StoreApp> = {
  shop: {
    key: "shop",
    name: "Seaton Swift",
    audience: "For shops and passengers",
    blurb: "Send a delivery or book a ride, and watch every trip move on the map.",
    ios: "https://apps.apple.com/gh/app/seaton-swift/id6804503568",
    android: SHOP_ON_PLAY ? playUrl("com.seatonlogistics.merchant") : null,
    androidPackage: "com.seatonlogistics.merchant",
    qr: "/qr-merchant.svg",
  },
  rider: {
    key: "rider",
    name: "Seaton Pro",
    audience: "For riders and drivers",
    blurb: "Take deliveries and rides near you, and follow your earnings.",
    ios: "https://apps.apple.com/gh/app/seaton-pro/id6804503774",
    android: RIDER_ON_PLAY ? playUrl("com.seatonlogistics.swift") : null,
    androidPackage: "com.seatonlogistics.swift",
    qr: "/qr-swift.svg",
  },
};

/** Shops first: they are the paying side, and the site sells to them. */
export const APP_LIST: StoreApp[] = [APPS.shop, APPS.rider];

export type ServiceKey = "swift" | "carry" | "move";

export const SERVICES: Record<ServiceKey, { label: string; blurb: string; commission: number }> = {
  swift: { label: "Swift", blurb: "Parcels, food & documents on a motorbike", commission: 10 },
  carry: { label: "Carry", blurb: "Bulk loads on an aboboyaa or small truck", commission: 12 },
  move:  { label: "Move",  blurb: "Full relocations by truck, helpers optional", commission: 12 },
};

// Rides (1.3.0). Booked in Seaton Swift, driven in Seaton Pro. The
// commission is published; fares never are.
export const RIDE_COMMISSION = 10;
// The car leads (Richmond, 29 Dec 2026), in the app's Choose a ride order:
// Glide, Okada, Pragya. Pages list RIDES in this key order.
export type RideKey = "car" | "okada" | "pragya";
export const RIDES: Record<RideKey, { name: string; kind: string; blurb: string }> = {
  car:    { name: "Glide",  kind: "Car",       blurb: "A comfortable closed car for you and your bags, rain or shine." },
  okada:  { name: "Okada",  kind: "Motorbike", blurb: "The quickest way through traffic, for one passenger." },
  pragya: { name: "Pragya", kind: "Tricycle",  blurb: "Room for a few passengers and their bags." },
};

/** "6. Commission and Payment" → "6-commission-and-payment" (anchor ids). */
export const slugify = (t: string) =>
  t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
