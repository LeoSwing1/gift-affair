"use client";

import { useEffect, useState } from "react";

/**
 * Logo loader. The mark breathes for about a second, then the overlay
 * lifts and the page is there. Replaces the old gift-box unwrap.
 *
 * Plays on every full page load. Reduced-motion users get a single quiet
 * frame rather than the pulse, and it never blocks for longer than its own
 * timeout even if something downstream is slow.
 */
export default function BrandLoader({ hold = 1050 }: { hold?: number }) {
  const [phase, setPhase] = useState<"in" | "out" | "gone">("in");

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wait = reduced ? 260 : hold;

    document.body.classList.add("loader-locked");
    const lift = window.setTimeout(() => setPhase("out"), wait);
    const clear = window.setTimeout(() => {
      setPhase("gone");
      document.body.classList.remove("loader-locked");
    }, wait + 520);

    return () => {
      window.clearTimeout(lift);
      window.clearTimeout(clear);
      document.body.classList.remove("loader-locked");
    };
  }, [hold]);

  if (phase === "gone") return null;

  return (
    <div className={`brand-loader ${phase === "out" ? "is-out" : ""}`} role="status" aria-live="polite">
      <span className="brand-loader__halo" aria-hidden="true" />
      <span className="brand-loader__ring" aria-hidden="true" />
      <img
        src="/logo-round.png"
        alt="Gift Affairs"
        width={168}
        height={168}
        className="brand-loader__mark"
        fetchPriority="high"
      />
      <span className="brand-loader__bar" aria-hidden="true"><i /></span>
      <span className="sr-only">Loading Gift Affairs</span>
    </div>
  );
}
