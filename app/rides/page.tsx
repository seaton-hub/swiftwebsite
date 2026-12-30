import type { Metadata } from "next";
import Link from "next/link";
import FAQAccordion, { type FAQItem } from "@/components/FAQAccordion";
import JsonLd from "@/components/JsonLd";
import ScrollReveal from "@/components/ScrollReveal";
import PageHero from "@/components/PageHero";
import RideShowcase from "@/components/RideShowcase";
import StoreButtons from "@/components/StoreButtons";
import { RIDES, type RideKey } from "@/lib/site";
import { faqSchema, breadcrumbSchema } from "@/lib/seo";

const title = "Book a Car, Okada or Pragya in Ghana | Seaton Swift Rides";
const description =
  "Book a ride in the Seaton Swift app. See your driver, the vehicle and its plate before you get in, share your trip live, and pay cash at the end.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/rides" },
  openGraph: { title, description, url: "/rides", type: "website" },
  twitter: { title, description },
};

// Line drawings of the three ride vehicles, in the site's icon style.
const vehicleIcons: Record<RideKey, React.ReactNode> = {
  okada: <><circle cx="5.5" cy="17" r="3" /><circle cx="18.5" cy="17" r="3" /><path d="M5.5 17l4-7h5l4 7M9.5 10L8 7H5M14.5 10l1.5-4h3" /></>,
  pragya: <><circle cx="5" cy="18" r="2.2" /><circle cx="18.5" cy="18" r="2.2" /><path d="M3 15V8a2 2 0 012-2h8l3 5h3.5a1.5 1.5 0 011.5 1.5V16M7.2 18h9M13 6v5h3" /></>,
  car: <><path d="M3 13l2-5.2A2 2 0 016.9 6.5h10.2A2 2 0 0119 7.8L21 13v4h-2M5 17H3v-4h18" /><circle cx="7" cy="17" r="2" /><circle cx="17" cy="17" r="2" /></>,
};

const safety = [
  {
    title: "Verified drivers",
    desc: "Our team checks every driver's Ghana Card, commercial licence, insurance and roadworthy before their first ride.",
    icon: <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="M9 12l2 2 4-4" /></>,
  },
  {
    title: "Check before you get in",
    desc: "Your app shows the driver's name and photo, the vehicle, its colour and its plate. If anything doesn't match, don't get in.",
    icon: <><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3M8.5 11l2 2 3.5-3.5" /></>,
  },
  {
    title: "Share your trip",
    desc: "Send a live link so family can follow your ride on a map. They don't need the app, and they never see the driver's number.",
    icon: <><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" /></>,
  },
  {
    title: "Help in one tap",
    desc: "Tap Safety on the ride screen and our team is alerted at once. Call 112 from the same place.",
    icon: <><path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6A19.8 19.8 0 012.1 4.2 2 2 0 014.1 2h3a2 2 0 012 1.7c.1 1 .4 1.9.7 2.8a2 2 0 01-.5 2.1L8 9.9a16 16 0 006 6l1.3-1.3a2 2 0 012.1-.4c.9.3 1.8.6 2.8.7a2 2 0 011.7 2z" /></>,
  },
];

const extras = [
  { title: "For someone else", desc: "Book a ride for a friend or family member. They get one text when a driver accepts." },
  { title: "Add a stop", desc: "Pick someone up or drop something off on the way." },
  { title: "Return trip", desc: "Going and coming back? Book both ways at once." },
  { title: "Offer more", desc: "If drivers near you are busy, offer more to find one sooner." },
];

// Rides questions live here only. The apps' FAQ screens are frozen and link to
// the website (Richmond, Oct 2026).
const faq: FAQItem[] = [
  { q: "Which app do I book a ride in?", a: "Seaton Swift, the same app shops use to send deliveries. Download it, sign up with your phone number and choose Just me. The app then opens on Ride." },
  { q: "How do I pay for a ride?", a: "In cash, to the driver, at the end of the ride. Rides are cash only for now." },
  { q: "How is the fare worked out?", a: "It depends on the vehicle and the distance, and the app shows it before you book. A stop or a return trip adds to it, and so does waiting at them past the free minutes. The app shows each change." },
  { q: "How do I know it's the right driver?", a: "Your app shows the driver's name and photo, the vehicle, its colour and its plate while they are on the way. Check all of them before you get in. If anything doesn't match, don't get in. Tap Safety on the ride screen to tell us." },
  { q: "Can I book a ride for someone else?", a: "Yes. Choose someone else under Who's riding and enter their name and phone number. They get one text when a driver accepts. Return trips can only be booked for yourself." },
  { q: "How do I share my trip?", a: "On the ride screen, tap Safety, then Share trip, and send the link by WhatsApp or SMS. Whoever opens it sees your driver's first name, the vehicle and its plate, and the ride moving on a map. They never see a phone number." },
  { q: "What if no driver is found?", a: "The app tells you, and you can try again or try an Okada. If rides aren't available where you are yet, the app says so, and you can change the pickup and try again." },
  { q: "What if my driver cancels?", a: "We ask other drivers near you straight away, for the same booking and fare. You don't need to book again." },
  { q: "Can I cancel a ride?", a: "Yes, from the ride screen. There is no fee for cancelling." },
  { q: "Something went wrong on my ride. What do I do?", a: "If you are in danger, call 112 from the ride screen. For anything else, tap Safety, then Report a problem, during the ride or after it. Our team replies in the app." },
];

export default function RidesPage() {
  return (
    <>
      <JsonLd data={[faqSchema(faq), breadcrumbSchema([{ name: "Rides", path: "/rides" }])]} />

      <PageHero
        badge="Seaton Swift Rides"
        title="Going somewhere? Get there"
        accent="swiftly."
        subtitle="Book a car, an Okada or a Pragya in the Seaton Swift app. See your driver before they arrive, and pay cash at the end."
        image="/gallery/page-rides.webp"
        imageAlt="A passenger with her phone checks her ride as the smiling driver waves from his silver car on a Kumasi street"
        actions={
          <>
            <Link href="/download#shop" className="inline-flex items-center justify-center gap-2 bg-brand-fill hover:bg-brand-fill-hover text-brand-ink font-semibold px-7 py-3.5 rounded-xl text-sm transition-colors shadow-(--shadow-brand)">
              Get Seaton Swift
              <svg aria-hidden width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
            </Link>
            <a href="#how" className="inline-flex items-center justify-center border border-line bg-surface hover:border-brand/50 hover:text-brand-text text-ink font-semibold px-7 py-3.5 rounded-xl text-sm transition-colors">
              How it works
            </a>
          </>
        }
      />

      {/* ── VEHICLES ── */}
      <section className="py-20">
        <div className="max-w-6xl mx-auto px-5">
          <ScrollReveal>
            <div className="text-center mb-14">
              <span className="text-brand-text text-xs font-semibold uppercase tracking-widest">Choose your ride</span>
              <h2 className="text-3xl sm:text-4xl font-extrabold mt-2">Three ways to get there</h2>
            </div>
          </ScrollReveal>
          <div className="grid md:grid-cols-3 gap-6">
            {(Object.keys(RIDES) as RideKey[]).map((k) => (
              <ScrollReveal key={k}>
                <div className="group bg-surface border border-line rounded-2xl p-8 h-full transition-all duration-300 hover:-translate-y-1.5 hover:border-brand/40 hover:shadow-(--shadow-md)">
                  <div className="w-14 h-14 rounded-2xl bg-brand/10 flex items-center justify-center mb-6 group-hover:bg-brand group-hover:scale-105 transition-all">
                    <svg aria-hidden width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--brand)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="group-hover:!stroke-white transition-colors">{vehicleIcons[k]}</svg>
                  </div>
                  <span className="text-brand-text text-[11px] font-bold tracking-widest uppercase">{RIDES[k].kind}</span>
                  <h3 className="text-lg font-bold mt-1 mb-3">{RIDES[k].name}</h3>
                  <p className="text-muted text-sm leading-relaxed">{RIDES[k].blurb}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section id="how" className="py-24 bg-canvas-deep scroll-mt-24">
        <div className="max-w-6xl mx-auto px-5">
          <ScrollReveal>
            <div className="text-center mb-16">
              <span className="text-brand-text text-xs font-semibold uppercase tracking-widest">How it works</span>
              <h2 className="text-3xl sm:text-4xl font-extrabold mt-2">Booking a ride</h2>
              <p className="text-muted mt-3">Six steps in the Seaton Swift app.</p>
            </div>
          </ScrollReveal>
          <RideShowcase />
        </div>
      </section>

      {/* ── SAFETY ── */}
      <section className="py-24">
        <div className="max-w-6xl mx-auto px-5">
          <ScrollReveal>
            <div className="text-center mb-14">
              <span className="text-brand-text text-xs font-semibold uppercase tracking-widest">Safety</span>
              <h2 className="text-3xl sm:text-4xl font-extrabold mt-2">Safety on every ride</h2>
            </div>
          </ScrollReveal>
          <div className="grid sm:grid-cols-2 gap-5">
            {safety.map((s) => (
              <ScrollReveal key={s.title}>
                <div className="flex gap-5 bg-surface border border-line rounded-2xl p-7 h-full transition-all duration-300 hover:-translate-y-1 hover:border-brand/30 hover:shadow-(--shadow-md)">
                  <div className="w-11 h-11 shrink-0 rounded-xl bg-brand/10 flex items-center justify-center">
                    <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--brand)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{s.icon}</svg>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold mb-2">{s.title}</h3>
                    <p className="text-muted text-sm leading-relaxed">{s.desc}</p>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── MORE WAYS TO RIDE ── */}
      <section className="py-20 bg-canvas-deep">
        <div className="max-w-6xl mx-auto px-5">
          <ScrollReveal>
            <div className="text-center mb-12">
              <span className="text-brand-text text-xs font-semibold uppercase tracking-widest">More ways to ride</span>
              <h2 className="text-3xl sm:text-4xl font-extrabold mt-2">Rides that fit your day</h2>
            </div>
          </ScrollReveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {extras.map((e) => (
              <ScrollReveal key={e.title}>
                <div className="bg-surface border border-line rounded-2xl p-7 h-full">
                  <h3 className="font-bold mb-2">{e.title}</h3>
                  <p className="text-muted text-sm leading-relaxed">{e.desc}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section id="faq" className="py-20 scroll-mt-24">
        <div className="max-w-3xl mx-auto px-5">
          <ScrollReveal>
            <div className="text-center mb-12">
              <span className="text-brand-text text-xs font-semibold uppercase tracking-widest">FAQ</span>
              <h2 className="text-3xl font-extrabold mt-2">Ride questions</h2>
            </div>
          </ScrollReveal>
          <FAQAccordion items={faq} />
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-24 px-5">
        <div className="max-w-4xl mx-auto">
          <ScrollReveal>
            <div className="bg-brand-fill rounded-3xl p-10 md:p-14 text-center relative overflow-hidden sheen">
              <div className="relative">
                <h2 className="text-3xl sm:text-4xl font-extrabold text-brand-ink mb-3">Ready to ride?</h2>
                <p className="text-brand-ink mb-8 max-w-md mx-auto">Download Seaton Swift and book your first ride. Drive instead? <Link href="/for-riders#rides" className="underline font-semibold">Join as a driver</Link>.</p>
                <StoreButtons app="shop" tone="brand" className="justify-center" />
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </>
  );
}
