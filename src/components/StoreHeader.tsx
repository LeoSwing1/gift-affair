"use client";

import Link from "next/link";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useCart } from "@/context/CartContext";
import MegaSearch from "@/components/MegaSearch";
import NoticeBar from "@/components/NoticeBar";
import { BRAND, NAV } from "@/lib/site";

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

  return (
    <>
      <div className="announcement">
        A LITTLE MAGIC, DELIVERED PAN-INDIA <span>✦</span> COMPLIMENTARY GIFT NOTE WITH EVERY ORDER
      </div>

      <header className={`site-header ${stuck ? "header-stuck" : ""}`}>
        <button className="icon-button mobile-menu" aria-label="Toggle navigation" onClick={() => setOpen(v => !v)}>
          {open ? <X /> : <Menu />}
        </button>

        {/* a real page load, not a client route change, so the ribbon plays again */}
        <a href="/" data-full-reload className="wordmark" aria-label={`${BRAND.name} home`}>
          <img src="/logo-round.png" alt="" aria-hidden="true" width={46} height={46} />
          <span className="wordmark__text">
            {BRAND.name.toUpperCase()}
            <small>{BRAND.tagline}</small>
          </span>
        </a>

        <div className="header-search">
          <MegaSearch />
        </div>

        <div className="nav-right">
          <Link className="cart-button" href="/cart">
            <ShoppingBag size={18} /><span>BAG ({count})</span>
          </Link>
        </div>

        <nav className={`nav-left ${open ? "nav-open" : ""}`}>
          {NAV.map(item => (
            <Link key={item.href} href={item.href} onClick={() => setOpen(false)}>{item.label}</Link>
          ))}
          <Link href="/contact" onClick={() => setOpen(false)}>GET IN TOUCH</Link>
          <Link href="/faq" onClick={() => setOpen(false)}>HELP</Link>
        </nav>
      </header>

      <NoticeBar />
    </>
  );
}
