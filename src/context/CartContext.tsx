"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { products, type Product } from "@/data/products";
import { GIFT_WRAPS } from "@/lib/site";

export type CartLine = {
  slug: string;
  quantity: number;
  /** gift wrap option id — "none" | "classic" | "festive" | "premium" */
  wrap: string;
  /** kept for backwards compatibility with carts saved by the old build */
  giftWrap: boolean;
  note: string;
  name?: string;
  category?: string;
  price?: number;
  image?: string;
};

type CartContextValue = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  wrapTotal: number;
  coupon: string;
  giftMessage: string;
  hidePrice: boolean;
  add: (product: Product, quantity?: number, options?: { giftWrap?: boolean; wrap?: string; note?: string }) => void;
  update: (slug: string, quantity: number) => void;
  remove: (slug: string) => void;
  setGiftWrap: (slug: string, value: boolean) => void;
  setWrap: (slug: string, wrap: string) => void;
  setNote: (slug: string, note: string) => void;
  setCoupon: (code: string) => void;
  setGiftMessage: (message: string) => void;
  setHidePrice: (value: boolean) => void;
  clear: () => void;
  /** last item added, with a changing stamp so repeat adds still fire */
  lastAdded: { name: string; slug: string; at: number } | null;
  dismissLastAdded: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "ga-cart-v2";
const LEGACY_KEY = "tga-cart-v1";

const wrapPrice = (id: string) => GIFT_WRAPS.find(w => w.id === id)?.price ?? 0;

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [coupon, setCoupon] = useState("");
  const [giftMessage, setGiftMessage] = useState("");
  const [hidePrice, setHidePrice] = useState(true);
  const [ready, setReady] = useState(false);
  const [lastAdded, setLastAdded] = useState<{ name: string; slug: string; at: number } | null>(null);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as {
          lines?: CartLine[]; coupon?: string; giftMessage?: string; hidePrice?: boolean;
        };
        if (Array.isArray(parsed.lines)) setLines(parsed.lines.map(normalise));
        if (typeof parsed.coupon === "string") setCoupon(parsed.coupon);
        if (typeof parsed.giftMessage === "string") setGiftMessage(parsed.giftMessage);
        if (typeof parsed.hidePrice === "boolean") setHidePrice(parsed.hidePrice);
      } else {
        const legacy = window.localStorage.getItem(LEGACY_KEY);
        if (legacy) setLines((JSON.parse(legacy) as CartLine[]).map(normalise));
      }
    } catch {
      /* ignore malformed local cart data */
    }
    setReady(true);
  }, []);

  /** Keep the cart in sync across tabs/windows. One tab's localStorage write
     fires a `storage` event in every other tab, which reloads cart state. */
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY) return;
      try {
        const parsed = e.newValue ? JSON.parse(e.newValue) : null;
        if (!parsed) return;
        if (Array.isArray(parsed.lines)) setLines(parsed.lines.map(normalise));
        if (typeof parsed.coupon === "string") setCoupon(parsed.coupon);
        if (typeof parsed.giftMessage === "string") setGiftMessage(parsed.giftMessage);
        if (typeof parsed.hidePrice === "boolean") setHidePrice(parsed.hidePrice);
      } catch {
        /* ignore malformed synced cart data */
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ lines, coupon, giftMessage, hidePrice }));
    } catch { /* storage can be full or blocked */ }
  }, [lines, coupon, giftMessage, hidePrice, ready]);

  const value = useMemo<CartContextValue>(() => {
    const priceOf = (line: CartLine) =>
      line.price ?? products.find(p => p.slug === line.slug)?.price ?? 0;

    const count = lines.reduce((sum, line) => sum + line.quantity, 0);
    const subtotal = lines.reduce((sum, line) => sum + priceOf(line) * line.quantity, 0);
    const wrapTotal = lines.reduce((sum, line) => sum + wrapPrice(line.wrap) * line.quantity, 0);

    return {
      lines, count, subtotal, wrapTotal, coupon, giftMessage, hidePrice,

      lastAdded,
      dismissLastAdded: () => setLastAdded(null),

      add: (product, quantity = 1, options = {}) => {
        setLastAdded({ name: product.name, slug: product.slug, at: Date.now() });
        return setLines(current => {
        const wrap = options.wrap ?? (options.giftWrap ? "classic" : "none");
        const existing = current.find(line => line.slug === product.slug);
        if (existing) {
          return current.map(line => line.slug === product.slug
            ? { ...line, quantity: Math.min(20, line.quantity + quantity), wrap, note: options.note ?? line.note }
            : line);
        }
        return [...current, {
          slug: product.slug,
          quantity,
          wrap,
          giftWrap: wrap !== "none",
          note: options.note ?? "",
          name: product.name,
          category: product.category,
          price: product.price,
          image: product.images?.[0]
        }];
        });
      },

      update: (slug, quantity) => setLines(current =>
        quantity < 1
          ? current.filter(line => line.slug !== slug)
          : current.map(line => line.slug === slug ? { ...line, quantity: Math.min(20, quantity) } : line)),

      remove: slug => setLines(current => current.filter(line => line.slug !== slug)),

      setGiftWrap: (slug, giftWrap) => setLines(current =>
        current.map(line => line.slug === slug
          ? { ...line, giftWrap, wrap: giftWrap ? (line.wrap === "none" ? "classic" : line.wrap) : "none" }
          : line)),

      setWrap: (slug, wrap) => setLines(current =>
        current.map(line => line.slug === slug ? { ...line, wrap, giftWrap: wrap !== "none" } : line)),

      setNote: (slug, note) => setLines(current =>
        current.map(line => line.slug === slug ? { ...line, note: note.slice(0, 300) } : line)),

      setCoupon, setGiftMessage, setHidePrice,
      clear: () => { setLines([]); setCoupon(""); setGiftMessage(""); }
    };
  }, [lines, coupon, giftMessage, hidePrice, lastAdded]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

function normalise(line: CartLine): CartLine {
  return {
    ...line,
    wrap: line.wrap ?? (line.giftWrap ? "classic" : "none"),
    giftWrap: line.giftWrap ?? false,
    note: line.note ?? "",
    quantity: Math.min(20, Math.max(1, Number(line.quantity) || 1))
  };
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
