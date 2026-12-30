"use client";

import { useState } from "react";
import { API_URL } from "@/lib/track";

/* ── Complaint form on a tracking link ──────────────────────────────────────
   Every identifier the report needs comes from the token in the URL, so the
   customer chooses only who and what, and types only what happened. This is
   also what makes the report trustworthy: nobody can file against a rider or
   shop they were not actually served by.

   The server (trackingController.submitComplaint) takes `about` as "rider" or
   "shop" and keeps any category it does not know as "other". On a ride the
   report is always about the driver ("rider" there), so a ride shows no
   choice. */

export type ReportAbout = "rider" | "shop";
export type ReportCategory = { value: string; label: string };

export default function TrackReportForm({
  code,
  noun,
  choices,
  categories,
  onCancel,
}: {
  code: string;
  /** "delivery" or "ride": what the link identifies. */
  noun: string;
  /** Who the report can be about, with the words shown. One choice shows as a line. */
  choices: readonly (readonly [ReportAbout, string])[];
  categories: readonly ReportCategory[];
  onCancel: () => void;
}) {
  const [about, setAbout] = useState<ReportAbout>(choices[0][0]);
  const [category, setCategory] = useState(categories[0].value);
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  // 16px on phones: iOS Safari zooms the whole page in when a field under 16px
  // gets focus, and leaves the customer zoomed in after they finish typing.
  const field =
    "w-full bg-canvas border border-line rounded-xl px-4 py-3 text-base sm:text-sm text-ink placeholder:text-muted focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/20 transition-all";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (message.trim().length < 10) {
      setErr("Please describe what happened in a little more detail.");
      return;
    }
    setBusy(true);
    setErr(null);
    try {
      const res = await fetch(`${API_URL}/api/track/${encodeURIComponent(code)}/report`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ about, category, message: message.trim(), name: name.trim(), phone: phone.trim() }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setErr(json.message || "Could not submit your report.");
      } else {
        setDone(String(json.data?.reference ?? ""));
      }
    } catch {
      setErr("We couldn't reach Seaton Swift. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="bg-surface border border-line rounded-3xl p-8 text-center shadow-(--shadow-md)">
        <div className="w-14 h-14 rounded-full bg-brand/10 border border-brand/20 flex items-center justify-center mx-auto mb-4">
          <svg aria-hidden width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--brand)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6L9 17l-5-5" />
          </svg>
        </div>
        <h3 className="text-xl font-bold mb-2">Report received</h3>
        <p className="text-muted text-sm max-w-sm mx-auto">
          Thank you. Our team has your report{done ? <> (reference <span className="text-ink font-semibold">#{done}</span>)</> : null} and
          will look into it.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="bg-surface border border-line rounded-3xl p-6 sm:p-8 shadow-(--shadow-md) flex flex-col gap-5">
      <div>
        <h3 className="text-xl font-bold">Report a problem</h3>
        <p className="text-muted text-sm mt-1">
          You don&apos;t need a reference number. This link already identifies the {noun}.
        </p>
      </div>

      {choices.length > 1 ? (
        <div>
          <span className="text-xs text-muted font-semibold block mb-1.5">This is about</span>
          <div className="grid grid-cols-2 gap-2">
            {choices.map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setAbout(value)}
                aria-pressed={about === value}
                className={`rounded-xl px-4 py-3 text-sm font-semibold border transition-colors text-left ${
                  about === value ? "border-brand text-brand-text bg-brand/5" : "border-line text-muted hover:border-brand/40"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <p className="text-sm">
          <span className="text-xs text-muted font-semibold block mb-1">This is about</span>
          <span className="font-semibold">{choices[0][1]}</span>
        </p>
      )}

      <div>
        <label htmlFor="category" className="text-xs text-muted font-semibold block mb-1.5">What went wrong?</label>
        <select id="category" value={category} onChange={(e) => setCategory(e.target.value)} className={field}>
          {categories.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select>
      </div>

      <div>
        <label htmlFor="message" className="text-xs text-muted font-semibold block mb-1.5">Tell us what happened</label>
        <textarea
          id="message" required rows={5} value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={2000}
          placeholder="Describe the problem in your own words…"
          className={`${field} resize-none`}
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="name" className="text-xs text-muted font-semibold block mb-1.5">Your name (optional)</label>
          <input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Kwame Mensah" className={field} />
        </div>
        <div>
          <label htmlFor="phone" className="text-xs text-muted font-semibold block mb-1.5">Phone to reach you (optional)</label>
          <input id="phone" type="tel" inputMode="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="024 000 0000" className={field} />
        </div>
      </div>
      <p className="text-muted text-xs -mt-2">
        Both optional. We use them only to contact you about this report. See our{" "}
        <a href="/privacy-policy" className="text-brand-text font-semibold hover:underline">Privacy Policy</a>.
      </p>

      {err && <p role="alert" className="text-danger-text text-sm font-medium">{err}</p>}

      <div className="flex gap-3">
        <button type="button" onClick={onCancel} className="flex-1 border border-line hover:border-brand rounded-xl py-3.5 text-sm font-semibold text-muted hover:text-ink transition-colors">
          Cancel
        </button>
        <button type="submit" disabled={busy} className="flex-[2] bg-brand-fill hover:bg-brand-fill-hover disabled:opacity-60 text-brand-ink font-semibold py-3.5 rounded-xl text-sm transition-all shadow-(--shadow-brand)">
          {busy ? "Sending…" : "Submit report"}
        </button>
      </div>
    </form>
  );
}
