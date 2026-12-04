"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Search, Sparkles, X } from "lucide-react";
import { SEARCH_OCCASIONS, SEARCH_PRICES, SEARCH_RECIPIENTS, SEARCH_VIBES } from "@/lib/site";
import { products, formatPrice, imageUrl } from "@/data/products";
import { analytics } from "@/lib/analytics";

/**
 * The search bar that sits at the top of every page, with a panel of
 * curated entry points — who it's for, the occasion, the budget, the vibe —
 * plus live product matches as you type.
 */
export default function MegaSearch({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);

  /* a navigation closes the panel — doing it in onClick cancelled the click */
  useEffect(() => { setOpen(false); setQuery(""); }, [pathname]);

  useEffect(() => {
    const onDown = (event: MouseEvent) => {
      if (!wrap.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, []);

  const term = query.trim().toLowerCase();
  const matches = term
    ? products.filter(p =>
        `${p.name} ${p.category} ${(p.occasions ?? []).join(" ")} ${(p.recipients ?? []).join(" ")} ${(p.vibes ?? []).join(" ")} ${(p.tags ?? []).join(" ")}`
          .toLowerCase().includes(term)
      ).slice(0, 5)
    : [];

  const popular = products.filter(p => p.badge).slice(0, 4);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!term) return;
    analytics.search(term, matches.length);
    setOpen(false);
    router.push(`/shop?q=${encodeURIComponent(query.trim())}`);
  }

  return (
    <div className={`mega-search ${compact ? "is-compact" : ""} ${open ? "is-open" : ""}`} ref={wrap}>
      <form className="mega-search__bar" onSubmit={submit} role="search">
        <Search size={17} aria-hidden="true" />
        <input
          value={query}
          onChange={e => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          placeholder="Search gifts, occasions or who it's for…"
          aria-label="Search gifts"
          aria-expanded={open}
        />
        {query && <button type="button" onClick={() => setQuery("")} aria-label="Clear search"><X size={15} /></button>}
        <button type="submit" className="mega-search__go">SEARCH</button>
      </form>

      {open && (
        <div className="mega-panel">
          {term ? (
            <div className="mega-panel__results">
              <h4>{matches.length ? `${matches.length} match${matches.length === 1 ? "" : "es"}` : "No direct matches"}</h4>
              {matches.map(p => (
                <Link key={p.slug} href={`/product/${p.slug}`} className="mega-hit">
                  <img src={imageUrl(p.images[0], 120)} alt="" aria-hidden="true" />
                  <span><strong>{p.name}</strong><small>{p.category}</small></span>
                  <b>{formatPrice(p.price)}</b>
                </Link>
              ))}
              <button className="mega-all" onClick={submit as unknown as () => void}>
                See everything for &ldquo;{query.trim()}&rdquo; →
              </button>
            </div>
          ) : (
            <div className="mega-panel__grid">
              <div>
                <h4>Gifts for</h4>
                <ul>{SEARCH_RECIPIENTS.map(i => <li key={i.label}><Link href={i.href}>{i.label}</Link></li>)}</ul>
              </div>
              <div>
                <h4>Shop by occasion</h4>
                <ul>{SEARCH_OCCASIONS.map(i => <li key={i.label}><Link href={i.href}>{i.label}</Link></li>)}</ul>
              </div>
              <div>
                <h4>By budget</h4>
                <ul>{SEARCH_PRICES.map(i => <li key={i.label}><Link href={i.href}>{i.label}</Link></li>)}</ul>
                <h4 className="mega-sub">Gifts by vibe</h4>
                <ul className="mega-vibes">{SEARCH_VIBES.map(i => <li key={i.label}><Link href={i.href}>{i.label}</Link></li>)}</ul>
              </div>
              <div className="mega-recs">
                <h4><Sparkles size={12} /> Recommended</h4>
                {popular.map(p => (
                  <Link key={p.slug} href={`/product/${p.slug}`} className="mega-hit">
                    <img src={imageUrl(p.images[0], 120)} alt="" aria-hidden="true" />
                    <span><strong>{p.name}</strong><small>{p.badge}</small></span>
                    <b>{formatPrice(p.price)}</b>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
