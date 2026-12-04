"use client";

import { useEffect } from "react";

/**
 * Site-wide interaction layer, mounted once.
 *
 * Four effects, all delegated from a handful of global listeners and all
 * written as transforms only, so none of them costs layout or paint:
 *   · a satin scroll-progress ribbon across the top
 *   · a soft spotlight that follows the pointer inside hero panels
 *   · a slight 3D tilt on cards
 *   · magnetic pull on primary buttons
 *
 * Everything is skipped for coarse pointers (phones, tablets) and for
 * anyone who prefers reduced motion.
 */
export default function Interactive() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(pointer: fine)").matches;

    /* ── scroll progress ribbon ─────────────────────────────── */
    const ribbon = document.createElement("div");
    ribbon.className = "scroll-ribbon";
    ribbon.setAttribute("aria-hidden", "true");
    ribbon.innerHTML = '<i></i><b></b>';
    document.body.appendChild(ribbon);
    const fill = ribbon.querySelector("i") as HTMLElement;
    const knot = ribbon.querySelector("b") as HTMLElement;

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const progress = max > 0 ? Math.min(1, window.scrollY / max) : 0;
        fill.style.transform = `scaleX(${progress})`;
        knot.style.transform = `translateX(${progress * 100}vw) translate(-50%,-50%)`;
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (reduced || !fine) {
      return () => { window.removeEventListener("scroll", onScroll); ribbon.remove(); };
    }

    /* ── pointer effects ────────────────────────────────────── */
    const TILT = ".product-card, .occasion-card, .review-card, .step-card, .contact-card";
    const MAGNET = ".button, .round-arrow, .wa-float";

    let raf = 0;
    let pending: PointerEvent | null = null;
    /* While a button is held, nothing may move: a transform applied between
       mousedown and mouseup shifts the element and the browser discards the
       click, which is what made links need a second press. */
    let held = false;
    let tilted: HTMLElement | null = null;
    let magnetised: HTMLElement | null = null;

    const clear = (el: HTMLElement | null) => { if (el) el.style.transform = ""; };

    const apply = () => {
      raf = 0;
      const event = pending;
      pending = null;
      if (!event || held) return;
      const target = event.target as HTMLElement | null;
      if (!target || !target.closest) return;

      /* spotlight follows the pointer inside any hero-ish panel */
      const panel = target.closest<HTMLElement>(".hero, .page-hero--vivid, .corp-split__art, .review-spotlight");
      if (panel) {
        const r = panel.getBoundingClientRect();
        panel.style.setProperty("--mx", `${((event.clientX - r.left) / r.width) * 100}%`);
        panel.style.setProperty("--my", `${((event.clientY - r.top) / r.height) * 100}%`);
        panel.classList.add("has-spotlight");
      }

      /* card tilt */
      const card = target.closest<HTMLElement>(TILT);
      if (card !== tilted) { clear(tilted); tilted = card; }
      if (card) {
        const r = card.getBoundingClientRect();
        const px = (event.clientX - r.left) / r.width - 0.5;
        const py = (event.clientY - r.top) / r.height - 0.5;
        card.style.transform =
          `perspective(900px) rotateX(${(-py * 4).toFixed(2)}deg) rotateY(${(px * 5).toFixed(2)}deg) translateY(-5px)`;
      }

      /* magnetic buttons */
      const magnet = target.closest<HTMLElement>(MAGNET);
      if (magnet !== magnetised) { clear(magnetised); magnetised = magnet; }
      if (magnet) {
        const r = magnet.getBoundingClientRect();
        const dx = (event.clientX - (r.left + r.width / 2)) / r.width;
        const dy = (event.clientY - (r.top + r.height / 2)) / r.height;
        magnet.style.transform = `translate(${(dx * 7).toFixed(1)}px, ${(dy * 7).toFixed(1)}px)`;
      }
    };

    const onMove = (event: PointerEvent) => {
      if (held || event.buttons !== 0) return;
      pending = event;
      if (!raf) raf = requestAnimationFrame(apply);
    };

    const onDown = () => {
      held = true;
      pending = null;
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
    };
    const onUp = () => { held = false; };

    const onLeave = () => {
      clear(tilted); clear(magnetised);
      tilted = null; magnetised = null;
      document.querySelectorAll(".has-spotlight").forEach(el => el.classList.remove("has-spotlight"));
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerdown", onDown, { passive: true, capture: true });
    document.addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("pointercancel", onUp, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);

    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerdown", onDown, { capture: true } as EventListenerOptions);
      document.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointercancel", onUp);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
      cancelAnimationFrame(raf);
      onLeave();
      ribbon.remove();
    };
  }, []);

  return null;
}
