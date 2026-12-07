"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { CartProvider } from "@/context/CartContext";
import RouteTransition from "@/components/RouteTransition";
import Interactive from "@/components/Interactive";
import RibbonIntro from "@/components/RibbonIntro";
import PageFade from "@/components/PageFade";
import SmoothScroll from "@/components/SmoothScroll";
import AmbientParticles from "@/components/AmbientParticles";
import ScrollAnimator from "@/components/ScrollAnimator";
import CartToast from "@/components/CartToast";

/**
 * Two loaders, two jobs.
 *
 *  - RibbonIntro plays once per full document load, so it is what you get on
 *    arrival, on a refresh, and whenever the logo is clicked (that link does a
 *    real page load on purpose).
 *  - PageFade is the one-second logo fade for moving between pages inside the
 *    site, where nothing reloads.
 */
export default function Providers({ children }: { children: React.ReactNode }) {
  const [introDone, setIntroDone] = useState(false);
  const pathname = usePathname();
  /* the admin is a work tool — no sparkles, no grain, no gift-box intro */
  const storefront = !pathname.startsWith("/admin");

  return (
    <CartProvider>
      {storefront && !introDone && <RibbonIntro onFinish={() => setIntroDone(true)} />}
      {storefront && <span className="grain" aria-hidden="true" />}
      {storefront && <AmbientParticles />}
      <ScrollAnimator />
      <CartToast />
      <SmoothScroll />
      <PageFade />
      <RouteTransition />
      <Interactive />
      {children}
    </CartProvider>
  );
}
