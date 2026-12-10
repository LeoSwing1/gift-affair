"use client";

import { SeasonalLogo } from "@/components/SeasonalDecor";
import Link from "next/link";
import { Menu, ShoppingBag } from "lucide-react";
import MobileDrawer from "@/components/MobileDrawer";
import { useState } from "react";
import { useCart } from "@/context/CartContext";
import MegaSearch from "@/components/MegaSearch";
import NoticeBar from "@/components/NoticeBar";
import { BRAND, NAV } from "@/lib/site";

export default function StoreHeader() {
  const { count } = useCart();
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="announcement">
        A LITTLE MAGIC, DELIVERED PAN-INDIA <span>✦</span> COMPLIMENTARY GIFT NOTE WITH EVERY ORDER
      </div>

      <header className="site-header">
        <button
          className="icon-button mobile-menu"
          aria-label="Open menu"
          aria-expanded={open}
          aria-controls="mobile-drawer"
          onClick={() => setOpen(true)}
        >
          <Menu />
        </button>

        {/* Client-side home navigation. */}
        <Link href="/" className="wordmark" aria-label={`${BRAND.name} home`}>
          <span className="seasonal-logo-wrap"><img src="/logo-round.png" alt="" aria-hidden="true" width={46} height={46} /><SeasonalLogo /></span>
          <span className="wordmark__text">
            {BRAND.name.toUpperCase()}
            <small>{BRAND.tagline}</small>
          </span>
        </Link>

        <div className="header-search">
          <MegaSearch />
        </div>

        <div className="nav-right">
          <Link className="cart-button" href="/cart">
            <ShoppingBag size={18} /><span>BAG ({count})</span>
          </Link>
        </div>

        {/* desktop nav only; small screens get the drawer below */}
        <nav className="nav-left">
          {NAV.map(item => <Link key={item.href} href={item.href}>{item.label}</Link>)}
          <Link href="/contact">GET IN TOUCH</Link>
          <Link href="/faq">HELP</Link>
        </nav>
      </header>

      <NoticeBar />
      <MobileDrawer open={open} onClose={() => setOpen(false)} />
    </>
  );
}
