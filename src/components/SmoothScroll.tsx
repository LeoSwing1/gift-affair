"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Interpolated wheel scrolling, so the page glides instead of stepping.
 *
 * Only on pointer devices: a touch screen already scrolls smoothly and
 * hijacking it adds latency rather than removing it. Lenis drives the real
 * window scroll (not a transformed wrapper), so the sticky header and the
 * scroll-triggered reveals keep working — they're fed off the same tick so
 * they can't drift a frame behind the content.
 */
export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;

    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      duration: 1.02,
      easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      syncTouch: false,
      wheelMultiplier: 1
    });

    const sync = () => ScrollTrigger.update();
    lenis.on("scroll", sync);

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      lenis.off("scroll", sync);
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
    };
  }, []);

  return null;
}
