"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { usePathname } from "next/navigation";
import { CartProvider } from "@/context/CartContext";
import RouteTransition from "@/components/RouteTransition";
import PageFade from "@/components/PageFade";
import dynamic from "next/dynamic";
const RibbonIntro = dynamic(() => import("@/components/RibbonIntro"), {ssr:false});
import ScrollAnimator from "@/components/ScrollAnimator";
import CartToast from "@/components/CartToast";

/** Homepage document-load ribbon introduction and non-blocking navigation feedback. */
export default function Providers({ children }: { children: React.ReactNode }) {
  const [showIntro, setShowIntro] = useState(false);
  const finish = useCallback(() => setShowIntro(false), []);
  const pathname = usePathname();
  /* the admin is a work tool — no sparkles, no grain, no gift-box intro */
  const storefront = !pathname.startsWith("/admin");

  const initialPath = useRef(pathname);
  useEffect(() => {
    if(initialPath.current !== "/" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setShowIntro(true);
  // Only the initial document mount, not client-side navigation.
  }, []);
  useEffect(() => { if(pathname !== "/") setShowIntro(false); }, [pathname]);
  return (
    <CartProvider>
      {storefront && showIntro && <RibbonIntro onFinish={finish} autoAfter={650} />}
      {/* PageFade is the one-second logo fade between pages; RouteTransition
          is the slim progress bar that starts on the click. The fade was
          built but never mounted, so page changes had no logo at all. */}
      {storefront && <><CartToast /><PageFade /><RouteTransition /><ScrollAnimator /></>}
      {children}
    </CartProvider>
  );
}
