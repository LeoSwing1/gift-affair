"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * One scroll-animation pass for every page.
 *
 * Instead of hand-wiring each section, this walks the page after every route
 * change and gives sections, cards and headings a staggered entrance. Pages
 * that already animate themselves opt out with data-no-anim.
 *
 * Deliberately CSS transitions driven by IntersectionObserver, not a motion
 * library: the hidden state is only ever applied BY this script, so if the
 * script fails nothing is left invisible — the failure mode is "no animation",
 * never "no content". There is a timed failsafe on top of that.
 */
const TARGETS = [
  "[data-anim]",
  "main section > .section-heading",
  "main .product-card",
  "main .occasion-card",
  "main .step-card",
  "main .value-card",
  "main .faq-item",
  "main .review-card",
  "main .stat-tile",
  "main section > h2",
  "main section > p",
  "main section > .chip-row",
  "main section > .grid",
  "main article"
].join(",");

/* never touch chrome, overlays or anything that animates itself */
const SKIP = ".drawer, .intro-gift, .brand-loader, .page-fade, .site-header, .footer, [data-no-anim], [data-no-anim] *";

export default function ScrollAnimator() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timers: number[] = [];
    let io: IntersectionObserver | null = null;

    // let the route paint before measuring it
    const kick = window.setTimeout(() => {
      const nodes = Array.from(document.querySelectorAll<HTMLElement>(TARGETS))
        .filter(el => !el.closest(SKIP))
        .filter(el => !el.hasAttribute("data-anim-init"))
        .filter(el => el.offsetParent !== null);

      if (!nodes.length) return;

      // stagger siblings so a grid of cards arrives as a wave, not a block
      const seen = new Map<Element, number>();
      for (const el of nodes) {
        const parent = el.parentElement ?? document.body;
        const i = seen.get(parent) ?? 0;
        seen.set(parent, i + 1);
        el.style.setProperty("--anim-delay", `${Math.min(i, 6) * 70}ms`);
        el.setAttribute("data-anim-init", "");
      }

      const reveal = (el: HTMLElement) => el.classList.add("is-anim-in");

      // anything already on screen comes in immediately, nothing waits for a scroll
      io = new IntersectionObserver((entries, obs) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          reveal(e.target as HTMLElement);
          obs.unobserve(e.target);
        }
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.04 });

      for (const el of nodes) io.observe(el);

      // failsafe: whatever the observer has not handled is shown anyway
      timers.push(window.setTimeout(() => {
        for (const el of nodes) if (!el.classList.contains("is-anim-in") && el.getBoundingClientRect().top < window.innerHeight) reveal(el);
      }, 1200));
      timers.push(window.setTimeout(() => { for (const el of nodes) reveal(el); }, 9000));
    }, 60);

    return () => {
      window.clearTimeout(kick);
      timers.forEach(window.clearTimeout);
      io?.disconnect();
    };
  }, [pathname]);

  return null;
}
