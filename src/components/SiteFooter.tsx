"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { BRAND, waLink } from "@/lib/site";
import { analytics } from "@/lib/analytics";
import { RibbonDivider, Scallop, ConfettiField, Bow } from "@/components/Decor";

export default function SiteFooter() {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  async function subscribe(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setNote("");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, consent })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not subscribe");
      analytics.newsletter("footer");
      setNote("You're on the list. Watch your inbox for a little joy.");
      setEmail("");
      setConsent(false);
    } catch (error) {
      setNote(error instanceof Error ? error.message : "Could not subscribe right now.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <RibbonDivider />
      <section id="newsletter" className="newsletter">
        <div className="aura aura-news" aria-hidden="true"><i /><i /></div>
        <div>
          <span className="eyebrow">GOOD THINGS IN YOUR INBOX</span>
          <h2>A little joy, <i>now and then.</i></h2>
          <p>Be first to know about new edits, thoughtful ideas and festive surprises.</p>
        </div>
        <form onSubmit={subscribe}>
          <input
            type="email" value={email} onChange={e => setEmail(e.target.value)}
            placeholder="Your email address" required aria-label="Email address"
          />
          <button type="submit" aria-label="Subscribe" disabled={busy}><ArrowRight /></button>
          <label className="newsletter-consent">
            <input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} required />
            I agree to receive email updates from {BRAND.name}.
          </label>
          {note && <small className="newsletter-note">{note}</small>}
        </form>
      </section>

      <footer className="footer footer--painted">
        <Scallop tone="ink" />
        <span className="footer-wash footer-wash--a" aria-hidden="true" />
        <span className="footer-wash footer-wash--b" aria-hidden="true" />
        <span className="footer-wash footer-wash--c" aria-hidden="true" />
        <ConfettiField density={12} />

        <div className="footer-top">
          <div className="footer-brand">
            {/* same as the header mark: a real reload, so the ribbon opens again */}
            <a href="/" data-full-reload className="footer-logo" aria-label={`${BRAND.name} home`}>
              <img src="/logo-round.png" alt="" aria-hidden="true" width={66} height={66} />
              <span>{BRAND.name.toUpperCase()}<small>{BRAND.tagline}</small></span>
            </a>
            <p>For all the people, all the moments<br />and all the feelings in between.</p>
            <span className="footer-bow" aria-hidden="true"><Bow size={92} /></span>
          </div>

          <div>
            <h4>EXPLORE</h4>
            <Link href="/shop">Shop all</Link>
            <Link href="/occasions">By occasion</Link>
            <Link href="/shop?vibe=Luxe">Gifts by vibe</Link>
            <Link href="/corporate">Corporate gifting</Link>
            <Link href="/about">About us</Link>
          </div>

          <div>
            <h4>GET IN TOUCH</h4>
            <a href={waLink(`Hi ${BRAND.name}, I have a question.`)} target="_blank" rel="noopener"
               onClick={() => analytics.whatsapp("footer")}>WhatsApp us</a>
            <a href={`tel:+${BRAND.phoneRaw}`} onClick={() => analytics.call("footer")}>{BRAND.phone}</a>
            <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a>
            <Link href="/contact">Send a message</Link>
            <span className="footer-muted">{BRAND.city}<br />{BRAND.hours}</span>
          </div>

          <div>
            <h4>HELP</h4>
            <Link href="/track">Track your order</Link>
            <Link href="/faq">FAQs</Link>
            <Link href="/policies/shipping">Shipping &amp; delivery</Link>
            <Link href="/policies/refund">Returns &amp; refunds</Link>
            <Link href="/policies/terms">Terms</Link>
            <Link href="/policies/privacy">Privacy</Link>
          </div>

          <div>
            <h4>FOLLOW THE FEELING</h4>
            <a href={BRAND.instagram} target="_blank" rel="noopener">Instagram ↗</a>
            <a href={BRAND.pinterest} target="_blank" rel="noopener">Pinterest ↗</a>
            <span className="footer-muted">Tag us and we&apos;ll reshare the good ones.</span>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} {BRAND.name.toUpperCase()}. MADE WITH FEELING.</span>
          <span>INDIA · ENGLISH · INR ₹</span>
          <span><Link href="/policies/privacy">PRIVACY</Link> &nbsp; <Link href="/policies/terms">TERMS</Link></span>
        </div>
      </footer>

      <a
        className="wa-float"
        href={waLink(`Hi ${BRAND.name}, I'd like some help choosing a gift.`)}
        target="_blank" rel="noopener"
        onClick={() => analytics.whatsapp("float")}
        aria-label="Chat with us on WhatsApp"
      >
        <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
          <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2m0 1.67c2.2 0 4.27.86 5.83 2.42a8.2 8.2 0 0 1 2.41 5.82c0 4.54-3.7 8.24-8.25 8.24a8.23 8.23 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24m-2.5 4.1c-.15 0-.4.06-.6.29-.21.23-.8.78-.8 1.9s.82 2.2.93 2.36c.12.15 1.6 2.44 3.87 3.42.54.23.96.37 1.29.48.54.17 1.03.15 1.42.09.43-.06 1.34-.55 1.53-1.08.19-.53.19-.98.13-1.08-.06-.1-.21-.15-.44-.27-.23-.11-1.34-.66-1.55-.74-.21-.08-.36-.11-.5.12-.15.23-.58.73-.71.88-.13.15-.26.17-.49.06-.23-.12-.97-.36-1.85-1.14-.68-.61-1.14-1.36-1.28-1.59-.13-.23-.01-.35.1-.47.1-.1.23-.27.35-.4.11-.14.15-.23.23-.39.08-.15.04-.29-.02-.4-.06-.12-.5-1.24-.7-1.69-.18-.44-.37-.38-.5-.39z" />
        </svg>
      </a>
    </>
  );
}
