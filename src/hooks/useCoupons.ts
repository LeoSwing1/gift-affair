"use client";

import { useEffect, useState } from "react";
import { COUPONS, type Coupon } from "@/lib/site";

/**
 * The live coupon list. Starts from the bundled set so the cart is never empty
 * while the request is in flight, then swaps in whatever the admin published.
 */
export function useCoupons() {
  const [coupons, setCoupons] = useState<Coupon[]>(COUPONS);

  useEffect(() => {
    let alive = true;
    fetch("/api/coupons")
      .then(r => (r.ok ? r.json() : null))
      .then(d => { if (alive && Array.isArray(d?.coupons) && d.coupons.length) setCoupons(d.coupons); })
      .catch(() => undefined);
    return () => { alive = false; };
  }, []);

  return coupons;
}
