"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Check, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/context/CartContext";

/**
 * One confirmation for every add-to-cart on the site.
 *
 * Adding something used to be silent on cards and left you to find the bag
 * yourself. This answers both halves: it says what went in, and it offers the
 * way straight to the cart.
 *
 * It listens to the cart's own signal rather than being wired per page, so
 * quick-add on a card, the product page and anything added later all get the
 * same behaviour.
 */
export default function CartToast() {
  const { lastAdded, dismissLastAdded, count } = useCart();
  const pathname = usePathname();
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (!lastAdded) return;
    setLeaving(false);
    // long enough to read and reach for, short enough not to sit in the way
    const fade = window.setTimeout(() => setLeaving(true), 5200);
    const gone = window.setTimeout(() => dismissLastAdded(), 5700);
    return () => { window.clearTimeout(fade); window.clearTimeout(gone); };
  }, [lastAdded, dismissLastAdded]);

  /* once you are in the cart the prompt has nothing left to offer */
  useEffect(() => {
    if (pathname === "/cart" || pathname === "/checkout") dismissLastAdded();
  }, [pathname, dismissLastAdded]);

  if (!lastAdded || pathname === "/cart" || pathname === "/checkout") return null;

  return (
    <div className={`cart-toast ${leaving ? "is-leaving" : ""}`} role="status" aria-live="polite">
      <span className="cart-toast__tick" aria-hidden="true"><Check size={16} /></span>

      <div className="cart-toast__copy">
        <strong>{lastAdded.name}</strong>
        <small>Added to your bag · {count} item{count === 1 ? "" : "s"}</small>
      </div>

      <Link className="cart-toast__go" href="/cart" onClick={() => dismissLastAdded()}>
        <ShoppingBag size={15} aria-hidden="true" /> GO TO CART
      </Link>

      <button className="cart-toast__close" onClick={() => dismissLastAdded()} aria-label="Keep shopping">
        <X size={16} />
      </button>
    </div>
  );
}
