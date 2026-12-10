"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { usePathname } from "next/navigation";
import { CartProvider } from "@/context/CartContext";
import RouteTransition from "@/components/RouteTransition";
import PageFade from "@/components/PageFade";
/* Not lazy-loaded: this is the first thing on the screen, so waiting for a
   separate chunk meant the page painted first and the intro flashed in
   afterwards. It still renders client-side only, via the mount effect. */
import RibbonIntro from "@/components/RibbonIntro";
import ScrollAnimator from "@/components/ScrollAnimator";
import SmoothScroll from "@/components/SmoothScroll";
import CartToast from "@/components/CartToast";

/** Ribbon intro on every document load; logo fade between pages. */
export default function Providers({ children }: { children: React.ReactNode }) {
  const [showIntro, setShowIntro] = useState(false);
  const finish = useCallback(() => setShowIntro(false), []);
  const pathname = usePathname();
  /* the admin is a work tool — no sparkles, no grain, no gift-box intro */
  const storefront = !pathname.startsWith("/admin");

  const entryPath = useRef(pathname);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (entryPath.current.startsWith("/admin")) return;
    setShowIntro(true);
  // Only the initial document mount, so opening or refreshing the site plays
  // the ribbon wherever you land; moving between pages gets PageFade instead.
  }, []);
  /* Dismiss only when the route actually changes, never on the first render:
     the old check ran on mount too, so arriving anywhere but "/" killed the
     intro before it drew a single frame. */
  useEffect(() => {
    if (pathname === entryPath.current) return;
    setShowIntro(false);
  }, [pathname]);
  return (
    <CartProvider>
      {storefront && showIntro && <RibbonIntro onFinish={finish} autoAfter={1300} />}
      {/* PageFade is the one-second logo fade between pages; RouteTransition
          is the slim progress bar that starts on the click. The fade was
          built but never mounted, so page changes had no logo at all. */}
      {/* Interpolated wheel scrolling, everywhere. It was written and the
          library installed, but never mounted, so nothing had it. Touch
          devices and reduced-motion users keep native scrolling. */}
      <SmoothScroll />
      {/* The admin is a work tool: it gets the smooth scroll, the click-time
          progress bar and the section reveals, but not the gift-box intro,
          the sparkles or the one-second logo fade — a full-screen fade
          between admin tabs is punishing when you are actually working. */}
      <RouteTransition />
      <ScrollAnimator />
      {storefront && <><CartToast /><PageFade /></>}
      {children}
    </CartProvider>
  );
}
