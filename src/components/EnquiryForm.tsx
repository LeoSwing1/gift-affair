"use client";

import { useState } from "react";
import { Check, Send } from "lucide-react";
import { analytics } from "@/lib/analytics";
import { burstFrom } from "@/lib/confetti";

export type EnquiryKind = "corporate" | "contact";

export default function EnquiryForm({ kind }: { kind: EnquiryKind }) {
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ reference: string; delivered: boolean; note?: string } | null>(null);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const button = form.querySelector("button[type=submit]");
    const data = Object.fromEntries(new FormData(form).entries());
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...data,
          kind,
          branding: data.branding === "on",
          multiAddress: data.multiAddress === "on"
        })
      });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload.error || "We couldn't send that.");
      analytics.lead(kind === "corporate" ? "corporate_form" : "contact_form");
      burstFrom(button, { count: 56, power: 1 });
      setDone(payload);
      form.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="enquiry-done">
        <Check size={26} />
        <h3>Got it — thank you.</h3>
        <p>
          Your reference is <strong>{done.reference}</strong>.{" "}
          {kind === "corporate"
            ? "We'll come back with a quote within 24 hours on working days."
            : "We usually reply the same working day."}
        </p>
        {done.note && <p className="small-print">{done.note}</p>}
        <button className="chip" onClick={() => setDone(null)}>Send another</button>
      </div>
    );
  }

  return (
    <form className="enquiry-form" onSubmit={submit}>
      {/* honeypot */}
      <input type="text" name="company_website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hp-field" />

      <div className="field-grid">
        <label className="field">
          <span>Your name</span>
          <input name="name" required placeholder="Full name" autoComplete="name" />
        </label>
        <label className="field">
          <span>Email</span>
          <input name="email" type="email" required placeholder="you@company.com" autoComplete="email" />
        </label>
        <label className="field">
          <span>Phone / WhatsApp</span>
          <input name="phone" inputMode="tel" placeholder="Optional" autoComplete="tel" />
        </label>

        {kind === "corporate" ? (
          <>
            <label className="field">
              <span>Company</span>
              <input name="companyName" placeholder="Company name" autoComplete="organization" />
            </label>
            <label className="field">
              <span>How many gifts?</span>
              <input name="quantity" placeholder="e.g. 150" inputMode="numeric" />
            </label>
            <label className="field">
              <span>Budget per gift</span>
              <input name="budget" placeholder="e.g. ₹1,500 – ₹2,500" />
            </label>
            <label className="field">
              <span>Needed by</span>
              <input name="neededBy" placeholder="e.g. 15 October" />
            </label>
          </>
        ) : (
          <>
            <label className="field">
              <span>What&apos;s this about?</span>
              <input name="subject" placeholder="e.g. Delivery question" />
            </label>
            <label className="field">
              <span>Order number <em>if you have one</em></span>
              <input name="orderNumber" placeholder="GA-XXXXX-XXXX" />
            </label>
          </>
        )}
      </div>

      {kind === "corporate" && (
        <div className="check-row">
          <label className="switch-row"><input type="checkbox" name="branding" /><span>We&apos;d like our logo on the box or card</span></label>
          <label className="switch-row"><input type="checkbox" name="multiAddress" /><span>Deliver to multiple addresses</span></label>
        </div>
      )}

      <label className="field">
        <span>Tell us a bit more</span>
        <textarea name="message" rows={5} placeholder={kind === "corporate" ? "Who are the gifts for, and what feeling are you going for?" : "How can we help?"} />
      </label>

      {error && <p className="field-error block-error">{error}</p>}

      <button className="button button-dark" type="submit" disabled={busy}>
        {busy ? "SENDING…" : <>{kind === "corporate" ? "REQUEST A QUOTE" : "SEND MESSAGE"} <Send size={15} /></>}
      </button>
      <p className="small-print">We reply within one working day. No mailing lists, no spam.</p>
    </form>
  );
}
