"use client";

import { publicFeed } from "@/lib/public-feed";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, Search, SlidersHorizontal, X } from "lucide-react";
import StoreHeader from "@/components/StoreHeader";
import SiteFooter from "@/components/SiteFooter";
import PageHero from "@/components/PageHero";
import ProductCard from "@/components/ProductCard";
import Reveal, { RevealGroup } from "@/components/Reveal";
import { RibbonDivider } from "@/components/Decor";
import StatsBand from "@/components/StatsBand";
import {
  CATEGORIES, OCCASIONS, PRICE_BANDS, RECIPIENTS, SORTS, VIBES,
  priceBandOf, products as seed, type Product
} from "@/data/products";
import { analytics, itemOf } from "@/lib/analytics";
import { TRUST } from "@/lib/site";

type Filters = {
  occasions: string[];
  recipients: string[];
  categories: string[];
  bands: string[];
  vibes: string[];
  personalisable: boolean;
  inStock: boolean;
};

const EMPTY: Filters = {
  occasions: [], recipients: [], categories: [], bands: [], vibes: [],
  personalisable: false, inStock: false
};

const PAGE_SIZE = 12;

export default function ShopPage() {
  const [catalog, setCatalog] = useState<Product[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("featured");
  const [filters, setFilters] = useState<Filters>(EMPTY);
  const [shown, setShown] = useState(PAGE_SIZE);
  const [drawer, setDrawer] = useState(false);
  const searchTimer = useRef<number | undefined>(undefined);

  /* The live catalogue is the database. In development it falls back to the
     bundled demo products so the shop is usable before anyone has run a
     migration — the same rule the product page already follows. Production
     never shows demo stock: an empty database means an empty shop, on
     purpose, because placeholder products must not look purchasable. */
  useEffect(() => {
    publicFeed<{source:string;products:Product[]}>("/api/catalog",5000)
      .then(data => {
        if (data.source === "database" && Array.isArray(data.products) && data.products.length) {
          setCatalog(data.products as Product[]);
        } else if (process.env.NODE_ENV !== "production") {
          setCatalog(seed);
        }
      })
      .catch(() => { setCatalog(process.env.NODE_ENV !== "production" ? seed : []); })
      .finally(() => setLoaded(true));
  }, []);

  /* read filters out of the URL once, so shared links keep their state */
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const list = (k: string) => sp.get(k)?.split(",").filter(Boolean) ?? [];
    setFilters({
      occasions: list("occasion"),
      recipients: list("for"),
      categories: list("category"),
      bands: list("price"),
      vibes: list("vibe"),
      personalisable: sp.get("personalise") === "1",
      inStock: sp.get("stock") === "1"
    });
    if (sp.get("q")) setQuery(sp.get("q") as string);
    if (sp.get("sort")) setSort(sp.get("sort") as string);
  }, []);

  /* keep the URL in step without adding history entries */
  useEffect(() => {
    if (!loaded) return;
    const sp = new URLSearchParams();
    if (filters.occasions.length) sp.set("occasion", filters.occasions.join(","));
    if (filters.recipients.length) sp.set("for", filters.recipients.join(","));
    if (filters.categories.length) sp.set("category", filters.categories.join(","));
    if (filters.bands.length) sp.set("price", filters.bands.join(","));
    if (filters.vibes.length) sp.set("vibe", filters.vibes.join(","));
    if (filters.personalisable) sp.set("personalise", "1");
    if (filters.inStock) sp.set("stock", "1");
    if (query) sp.set("q", query);
    if (sort !== "featured") sp.set("sort", sort);
    const qs = sp.toString();
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
  }, [filters, query, sort, loaded]);

  const toggle = useCallback((group: keyof Filters, value: string) => {
    setShown(PAGE_SIZE);
    setFilters(current => {
      const list = current[group] as string[];
      const next = list.includes(value) ? list.filter(v => v !== value) : [...list, value];
      analytics.filter(group, value);
      return { ...current, [group]: next };
    });
  }, []);

  const toggleFlag = useCallback((group: "personalisable" | "inStock") => {
    setShown(PAGE_SIZE);
    setFilters(c => ({ ...c, [group]: !c[group] }));
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = catalog.filter(p => {
      if (filters.occasions.length && !filters.occasions.some(o => p.occasions?.includes(o))) return false;
      if (filters.recipients.length && !filters.recipients.some(r => p.recipients?.includes(r))) return false;
      if (filters.categories.length && !filters.categories.includes(p.category)) return false;
      if (filters.bands.length && !filters.bands.includes(priceBandOf(p.price))) return false;
      if (filters.vibes.length && !filters.vibes.some(v => p.vibes?.includes(v))) return false;
      if (filters.personalisable && !p.customizable) return false;
      if (filters.inStock && p.stock === 0) return false;
      if (q) {
        const hay = `${p.name} ${p.category} ${p.description} ${(p.occasions ?? []).join(" ")} ${(p.recipients ?? []).join(" ")} ${(p.vibes ?? []).join(" ")} ${(p.tags ?? []).join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sort === "low") list = [...list].sort((a, b) => a.price - b.price);
    else if (sort === "high") list = [...list].sort((a, b) => b.price - a.price);
    else if (sort === "rating") list = [...list].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
    else if (sort === "new") list = [...list].slice().reverse();
    else list = [...list].sort((a, b) => (b.badge ? 1 : 0) - (a.badge ? 1 : 0) || (b.rating ?? 0) - (a.rating ?? 0));

    return list;
  }, [catalog, filters, query, sort]);

  /* report the list once it settles */
  useEffect(() => {
    if (!loaded) return;
    analytics.viewItemList("Shop", results.slice(0, 20).map(p => itemOf(p)));
  }, [results, loaded]);

  function onSearch(value: string) {
    setQuery(value);
    setShown(PAGE_SIZE);
    window.clearTimeout(searchTimer.current);
    searchTimer.current = window.setTimeout(() => {
      if (value.trim()) analytics.search(value.trim(), results.length);
    }, 700);
  }

  const activeChips = [
    ...filters.occasions.map(v => ({ group: "occasions" as const, v })),
    ...filters.recipients.map(v => ({ group: "recipients" as const, v })),
    ...filters.categories.map(v => ({ group: "categories" as const, v })),
    ...filters.vibes.map(v => ({ group: "vibes" as const, v })),
    ...filters.bands.map(v => ({ group: "bands" as const, v, label: PRICE_BANDS.find(b => b.id === v)?.label }))
  ];
  const activeCount = activeChips.length + (filters.personalisable ? 1 : 0) + (filters.inStock ? 1 : 0);

  const FilterPanel = (
    <>
      <FilterGroup title="OCCASION">
        {OCCASIONS.map(o => (
          <Check_ key={o} on={filters.occasions.includes(o)} onClick={() => toggle("occasions", o)}>{o}</Check_>
        ))}
      </FilterGroup>
      <FilterGroup title="WHO IT'S FOR">
        {RECIPIENTS.map(r => (
          <Check_ key={r} on={filters.recipients.includes(r)} onClick={() => toggle("recipients", r)}>{r}</Check_>
        ))}
      </FilterGroup>
      <FilterGroup title="GIFT TYPE">
        {CATEGORIES.map(c => (
          <Check_ key={c} on={filters.categories.includes(c)} onClick={() => toggle("categories", c)}>{c}</Check_>
        ))}
      </FilterGroup>
      <FilterGroup title="GIFTS BY VIBE">
        {VIBES.map(v => (
          <Check_ key={v} on={filters.vibes.includes(v)} onClick={() => toggle("vibes", v)}>{v}</Check_>
        ))}
      </FilterGroup>
      <FilterGroup title="PRICE">
        {PRICE_BANDS.map(b => (
          <Check_ key={b.id} on={filters.bands.includes(b.id)} onClick={() => toggle("bands", b.id)}>{b.label}</Check_>
        ))}
      </FilterGroup>
      <FilterGroup title="MORE">
        <Check_ on={filters.personalisable} onClick={() => toggleFlag("personalisable")}>Can be personalised</Check_>
        <Check_ on={filters.inStock} onClick={() => toggleFlag("inStock")}>In stock only</Check_>
      </FilterGroup>
      {activeCount > 0 && (
        <button className="filters-clear" onClick={() => { setFilters(EMPTY); setShown(PAGE_SIZE); }}>
          Clear all filters
        </button>
      )}
    </>
  );

  return (
    <main>
      <StoreHeader />
      <PageHero
        eyebrow="FIND SOMETHING MEANINGFUL"
        title="Gifts for"
        accent="every feeling."
        lead="Thoughtful edits for the people and moments that matter. Filter by occasion, by who it's for, or just by what feels right."
        crumbs={[{ label: "Shop" }]}
      />

      <section className="shop-layout">
        <aside className="shop-filters" aria-label="Filters">{FilterPanel}</aside>

        <div className="shop-results">
          <div className="shop-toolbar">
            <label className="search-field">
              <Search size={16} />
              <input
                value={query}
                onChange={e => onSearch(e.target.value)}
                placeholder="Search gifts, occasions, little joys…"
                aria-label="Search gifts"
              />
              {query && <button onClick={() => onSearch("")} aria-label="Clear search"><X size={14} /></button>}
            </label>
            <button className="filters-open" onClick={() => setDrawer(true)}>
              <SlidersHorizontal size={15} /> FILTERS{activeCount ? ` (${activeCount})` : ""}
            </button>
            <select value={sort} onChange={e => setSort(e.target.value)} aria-label="Sort products">
              {SORTS.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </div>

          {activeCount > 0 && (
            <div className="active-chips">
              {activeChips.map(c => (
                <span className="chip chip--on" key={`${c.group}-${c.v}`}>
                  {("label" in c && c.label) || c.v}
                  <button onClick={() => toggle(c.group, c.v)} aria-label={`Remove ${c.v} filter`}><X size={11} /></button>
                </span>
              ))}
              {filters.personalisable && (
                <span className="chip chip--on">Personalisable
                  <button onClick={() => toggleFlag("personalisable")} aria-label="Remove filter"><X size={11} /></button>
                </span>
              )}
              {filters.inStock && (
                <span className="chip chip--on">In stock
                  <button onClick={() => toggleFlag("inStock")} aria-label="Remove filter"><X size={11} /></button>
                </span>
              )}
              <button className="chip" onClick={() => setFilters(EMPTY)}>Clear all</button>
            </div>
          )}

          <p className="result-count">
            {loaded ? `${results.length} thoughtful ${results.length === 1 ? "find" : "finds"}` : "Finding the good ones…"}
          </p>

          {!loaded ? (
            <div className="product-grid shop-product-grid">
              {Array.from({ length: 6 }).map((_, i) => (
                <div className="skeleton-card" key={i}>
                  <div className="skeleton" /><div className="skeleton" style={{ height: 13, width: "70%" }} />
                  <div className="skeleton" style={{ height: 11, width: "40%" }} />
                </div>
              ))}
            </div>
          ) : results.length === 0 ? (
            <div className="empty-state">
              No gifts match that just yet.<br />
              <button className="chip" style={{ marginTop: 14 }} onClick={() => { setFilters(EMPTY); setQuery(""); }}>
                Clear filters and start again
              </button>
            </div>
          ) : (
            <>
              <RevealGroup className="product-grid shop-product-grid" step={55}>
                {results.slice(0, shown).map(p => (
                  <ProductCard key={p.slug} product={p} listName="Shop" />
                ))}
              </RevealGroup>
              {shown < results.length && (
                <div className="load-more-wrap">
                  <button className="button button-dark" onClick={() => setShown(s => s + PAGE_SIZE)}>
                    LOAD MORE GIFTS ({results.length - shown} left)
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      <StatsBand tone="cream" />

      <RibbonDivider />

      <Reveal as="section" className="trust-row">
        {TRUST.map(t => (
          <div key={t.title}><strong>{t.title.toUpperCase()}</strong><span>{t.note}</span></div>
        ))}
      </Reveal>

      <SiteFooter />

      {/* mobile filter drawer */}
      <div className={`filters-drawer ${drawer ? "is-open" : ""}`} role="dialog" aria-label="Filters" aria-modal={drawer}>
        <div className="filters-drawer__head">
          <strong>FILTERS{activeCount ? ` (${activeCount})` : ""}</strong>
          <button onClick={() => setDrawer(false)} aria-label="Close filters"><X size={18} /></button>
        </div>
        <div className="filters-drawer__body">{FilterPanel}</div>
        <div className="filters-drawer__foot">
          <button className="button button-dark" onClick={() => setDrawer(false)}>
            SHOW {results.length} {results.length === 1 ? "GIFT" : "GIFTS"}
          </button>
        </div>
      </div>
      {drawer && <div className="drawer-veil" onClick={() => setDrawer(false)} aria-hidden="true" />}
    </main>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="filter-group">
      <h3>{title}</h3>
      <div className="filter-list">{children}</div>
    </div>
  );
}

function Check_({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button className={`filter-check ${on ? "is-on" : ""}`} onClick={onClick} aria-pressed={on}>
      <span className="filter-box">{on && <Check size={11} strokeWidth={3} />}</span>
      {children}
    </button>
  );
}
