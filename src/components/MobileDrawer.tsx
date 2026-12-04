"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Search, X } from "lucide-react";
import {
  BRAND, NAV, SEARCH_RECIPIENTS, SEARCH_OCCASIONS, SEARCH_PRICES, SEARCH_VIBES
} from "@/lib/site";

/**
 * The small-screen navigation sheet.
 *
 * It replaces the old panel that hung off the header: this one is full height,
 * sits over a dimmed backdrop, scrolls on its own and carries the search field
 * and every browse group, so the whole catalogue is reachable without the
 * desktop mega panel.
 *
 * Links deliberately do NOT close it in their own onClick. Unmounting an
 * anchor inside its own click handler cancels the navigation — the bug that
 * made menu taps do nothing. It closes when the route actually changes.
 */
export default function MobileDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname();
  const [term, setTerm] = useState("");
  const sheet = useRef<HTMLDivElement>(null);
  const seen = useRef(pathname);

  /* the route moved — the sheet has done its job */
  useEffect(() => {
    if (pathname === seen.current) return;
    seen.current = pathname;
    onClose();
  }, [pathname, onClose]);

  useEffect(() => {
    if (!open) return;
    document.body.classList.add("drawer-locked");
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    sheet.current?.focus();
    return () => {
      document.body.classList.remove("drawer-locked");
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  function submit(e: FormEvent) {
    e.preventDefault();
    const q = term.trim();
    if (q) window.location.assign(`/shop?q=${encodeURIComponent(q)}`);
  }

  const groups: [string, { label: string; href: string }[]][] = [
    ["GIFTS FOR", SEARCH_RECIPIENTS],
    ["SHOP BY OCCASION", SEARCH_OCCASIONS],
    ["BY BUDGET", SEARCH_PRICES],
    ["GIFTS BY VIBE", SEARCH_VIBES]
  ];

  return (
    <>
      <div className={`drawer-veil ${open ? "is-open" : ""}`} onClick={onClose} aria-hidden="true" />

      <aside
        ref={sheet}
        className={`drawer ${open ? "is-open" : ""}`}
        id="mobile-drawer"
        data-lenis-prevent
        tabIndex={-1}
        aria-hidden={!open}
        aria-label="Menu"
      >
        <header className="drawer__head">
          <span className="drawer__brand">
            <img src="/logo-round.png" alt="" aria-hidden="true" width={54} height={54} />
            <b>{BRAND.name.toUpperCase()}<small>{BRAND.tagline}</small></b>
          </span>
          <button className="drawer__close" onClick={onClose} aria-label="Close menu"><X size={24} /></button>
        </header>

        <form className="drawer__search" onSubmit={submit} role="search">
          <Search size={20} aria-hidden="true" />
          <input
            value={term}
            onChange={e => setTerm(e.target.value)}
            placeholder="Search gifts, hampers, occasions…"
            aria-label="Search gifts"
          />
        </form>

        <nav className="drawer__main">
          {NAV.map(item => <Link key={item.href} href={item.href}>{item.label}</Link>)}
          <Link href="/contact">GET IN TOUCH</Link>
          <Link href="/faq">HELP</Link>
        </nav>

        {groups.map(([title, items]) => (
          <section className="drawer__group" key={title}>
            <h3>{title}</h3>
            <div>{items.map(i => <Link key={i.href + i.label} href={i.href}>{i.label}</Link>)}</div>
          </section>
        ))}

        <footer className="drawer__foot">
          <Link className="button button-dark" href="/shop">SHOP EVERYTHING</Link>
          <p>{BRAND.tagline}</p>
        </footer>
      </aside>
    </>
  );
}
