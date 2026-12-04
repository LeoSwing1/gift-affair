"use client";
import Link from "next/link";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useCart } from "@/context/CartContext";

export default function StoreHeader() {
  const { count } = useCart();
  const [open, setOpen] = useState(false);
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return <>
    <div className="announcement">A LITTLE MAGIC, DELIVERED PAN-INDIA <span>✦</span> COMPLIMENTARY GIFT NOTE WITH EVERY ORDER</div>
    <header className={`site-header ${stuck ? "header-stuck" : ""}`}>
      <button className="icon-button mobile-menu" aria-label="Toggle navigation" onClick={() => setOpen(v => !v)}>{open ? <X/> : <Menu/>}</button>
      <nav className={`nav-left ${open ? "nav-open" : ""}`}>
        <Link href="/shop">SHOP ALL</Link><Link href="/occasions">BY OCCASION</Link><Link href="/corporate">CORPORATE</Link><Link href="/about">ABOUT</Link>
      </nav>
      <Link href="/" className="wordmark">GIFT AFFAIRS<span>BEAUTIFUL AFFAIRS OF GIFTS AND FEELINGS</span></Link>
      <div className="nav-right"><Link className="icon-button" href="/shop" aria-label="Search products"><Search/></Link><Link className="cart-button" href="/cart"><ShoppingBag size={18}/><span>BAG ({count})</span></Link></div>
    </header>
  </>;
}
