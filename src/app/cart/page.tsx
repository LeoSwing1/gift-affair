"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Check, Gift, Minus, Plus, Tag, Trash2, Truck, X } from "lucide-react";
import StoreHeader from "@/components/StoreHeader";
import SiteFooter from "@/components/SiteFooter";
import PageHero from "@/components/PageHero";
import ProductCard from "@/components/ProductCard";
import Reveal, { RevealGroup } from "@/components/Reveal";
import { RibbonDivider } from "@/components/Decor";
import { useCart } from "@/context/CartContext";
import { formatPrice, imageUrl, products } from "@/data/products";
import { applyCoupon, FREE_SHIPPING_ABOVE, GIFT_WRAPS, FLAT_SHIPPING } from "@/lib/site";
import { useCoupons } from "@/hooks/useCoupons";
import { analytics, itemOf } from "@/lib/analytics";

export default function CartPage() {
  const cart = useCart();
  const { lines, subtotal, wrapTotal, coupon, giftMessage, hidePrice } = cart;
  const coupons = useCoupons();
  const [codeInput, setCodeInput] = useState(coupon);
  const [codeNote, setCodeNote] = useState("");

  useEffect(() => { setCodeInput(coupon); }, [coupon]);

  const goods = subtotal + wrapTotal;

  const discountResult = useMemo(
    () => (coupon ? applyCoupon(coupon, goods, coupons) : null),
    [coupon, goods, coupons]
  );
  const discount = discountResult?.ok ? discountResult.discount : 0;
  const freeShip = discountResult?.ok ? discountResult.freeShipping : false;
  const shipping = freeShip || goods >= FREE_SHIPPING_ABOVE ? 0 : goods > 0 ? FLAT_SHIPPING : 0;
  const total = Math.max(0, goods + shipping - discount);
  const toFreeShipping = Math.max(0, FREE_SHIPPING_ABOVE - goods);
  const progress = Math.min(100, Math.round((goods / FREE_SHIPPING_ABOVE) * 100));

  const cartItems = lines.map(l => itemOf(
    { slug: l.slug, name: l.name ?? l.slug, category: l.category, price: l.price },
    l.quantity
  ));

  useEffect(() => {
    if (lines.length) analytics.viewCart(total, cartItems);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lines.length]);

  function submitCoupon(e: React.FormEvent) {
    e.preventDefault();
    const result = applyCoupon(codeInput, goods, coupons);
    if (!result.ok) { setCodeNote(result.message); return; }
    cart.setCoupon(result.coupon.code);
    setCodeNote("");
    analytics.filter("coupon", result.coupon.code);
  }

  const suggestions = products
    .filter(p => !lines.some(l => l.slug === p.slug) && p.stock > 0)
    .slice(0, 4);

  if (lines.length === 0) {
    return (
      <main>
        <StoreHeader />
        <PageHero eyebrow="YOUR GIFT BAG" title="Nothing in here" accent="just yet." crumbs={[{ label: "Bag" }]} />
        <section className="cart-empty">
          <Gift size={30} />
          <p>Your gift bag is empty — but that is easily fixed.</p>
          <Link href="/shop" className="button button-dark">EXPLORE THE GIFTS</Link>
        </section>
        <RibbonDivider />
        <section className="section">
          <Reveal className="section-heading">
            <div><span className="eyebrow">START HERE</span><h2>The ones everyone <i>loves.</i></h2></div>
            <Link href="/shop" className="text-link">SHOP ALL</Link>
          </Reveal>
          <RevealGroup className="product-grid">
            {suggestions.map(p => <ProductCard key={p.slug} product={p} listName="Empty cart" />)}
          </RevealGroup>
        </section>
        <SiteFooter />
      </main>
    );
  }

  return (
    <main>
      <StoreHeader />
      <PageHero
        eyebrow="YOUR GIFT BAG"
        title="Almost"
        accent="ready to send."
        lead="Check the wrap, add a message, and we'll take it from here."
        crumbs={[{ label: "Bag" }]}
      />

      <section className="cart-layout">
        <div className="cart-lines">
          {/* free shipping nudge */}
          <div className="ship-meter">
            <div className="ship-meter__bar"><span style={{ width: `${progress}%` }} /></div>
            <p>
              {toFreeShipping > 0
                ? <><Truck size={13} /> Add {formatPrice(toFreeShipping)} more for free delivery</>
                : <><Check size={13} /> Free delivery unlocked</>}
            </p>
          </div>

          {lines.map(line => {
            const wrap = GIFT_WRAPS.find(w => w.id === line.wrap) ?? GIFT_WRAPS[0];
            const unit = line.price ?? 0;
            return (
              <article className="cart-line" key={line.slug}>
                <Link href={`/product/${line.slug}`} className="cart-line__img">
                  <img src={imageUrl(line.image || "photo-1549465220-1a8b9238cd48", 320)} alt={line.name ?? line.slug} />
                </Link>

                <div className="cart-line__body">
                  <div className="cart-line__top">
                    <div>
                      <h3><Link href={`/product/${line.slug}`}>{line.name ?? line.slug}</Link></h3>
                      <span className="product-sub">{line.category}</span>
                    </div>
                    <button
                      className="cart-line__remove"
                      onClick={() => {
                        analytics.removeFromCart(itemOf({ slug: line.slug, name: line.name ?? line.slug, price: line.price }, line.quantity));
                        cart.remove(line.slug);
                      }}
                      aria-label={`Remove ${line.name ?? line.slug}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>

                  <label className="cart-wrap-select">
                    <span><Gift size={12} /> Gift wrap</span>
                    <select value={line.wrap} onChange={e => { cart.setWrap(line.slug, e.target.value); analytics.giftWrap(e.target.value); }}>
                      {GIFT_WRAPS.map(w => (
                        <option key={w.id} value={w.id}>
                          {w.label}{w.price ? ` (+${formatPrice(w.price)})` : " (free)"}
                        </option>
                      ))}
                    </select>
                  </label>

                  {line.note && <p className="cart-line__note">{line.note}</p>}

                  <div className="cart-line__foot">
                    <div className="quantity-control">
                      <button onClick={() => cart.update(line.slug, line.quantity - 1)} aria-label="Decrease quantity"><Minus size={12} /></button>
                      <span>{line.quantity}</span>
                      <button onClick={() => cart.update(line.slug, line.quantity + 1)} aria-label="Increase quantity"><Plus size={12} /></button>
                    </div>
                    <p className="price">
                      {formatPrice((unit + wrap.price) * line.quantity)}
                      {wrap.price > 0 && <small> incl. {wrap.label.toLowerCase()}</small>}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}

          {/* one message for the whole order */}
          <div className="cart-gift-block">
            <label className="field">
              <span>Gift message for this order <em>optional</em></span>
              <textarea
                value={giftMessage}
                onChange={e => cart.setGiftMessage(e.target.value.slice(0, 300))}
                placeholder="Handwritten on a card and tucked inside…"
                maxLength={300}
              />
              <small>{giftMessage.length}/300</small>
            </label>
            <label className="switch-row">
              <input type="checkbox" checked={hidePrice} onChange={e => cart.setHidePrice(e.target.checked)} />
              <span>Hide the price from the recipient <em>recommended</em></span>
            </label>
          </div>

          <Link href="/shop" className="text-link cart-continue">← CONTINUE SHOPPING</Link>
        </div>

        {/* summary */}
        <aside className="cart-summary">
          <h2>Order summary</h2>

          <form className="coupon-row" onSubmit={submitCoupon}>
            <label className="field">
              <span><Tag size={12} /> Discount code</span>
              <div className="coupon-input">
                <input
                  value={codeInput}
                  onChange={e => { setCodeInput(e.target.value.toUpperCase()); setCodeNote(""); }}
                  placeholder="Enter code"
                  aria-label="Discount code"
                />
                <button type="submit">APPLY</button>
              </div>
            </label>
          </form>
          {codeNote && <p className="coupon-note is-no">{codeNote}</p>}
          {discountResult?.ok && (
            <p className="coupon-note is-ok">
              <Check size={12} /> {discountResult.coupon.label}
              <button onClick={() => { cart.setCoupon(""); setCodeInput(""); }} aria-label="Remove code"><X size={11} /></button>
            </p>
          )}
          <div className="coupon-hints">
            {coupons.filter(c => c.code !== coupon).slice(0, 2).map(c => (
              <button key={c.code} className="chip" onClick={() => { setCodeInput(c.code); cart.setCoupon(c.code); }}>
                {c.code} · {c.label}
              </button>
            ))}
          </div>

          <dl className="summary-lines">
            <div><dt>Subtotal</dt><dd>{formatPrice(subtotal)}</dd></div>
            {wrapTotal > 0 && <div><dt>Gift wrap</dt><dd>{formatPrice(wrapTotal)}</dd></div>}
            <div><dt>Delivery</dt><dd>{shipping === 0 ? "Free" : formatPrice(shipping)}</dd></div>
            {discount > 0 && <div className="is-discount"><dt>Discount ({coupon})</dt><dd>−{formatPrice(discount)}</dd></div>}
            <div className="summary-total"><dt>Total</dt><dd>{formatPrice(total)}</dd></div>
          </dl>
          <p className="summary-tax">Inclusive of all taxes. GST invoice emailed to you, never to the recipient.</p>

          <Link
            href="/checkout"
            className="button button-dark"
            onClick={() => analytics.beginCheckout(total, cartItems)}
          >
            PROCEED TO CHECKOUT
          </Link>

          <ul className="summary-perks">
            <li><Check size={12} /> Price-free packing slip</li>
            <li><Check size={12} /> Tracked pan-India delivery</li>
            <li><Check size={12} /> Replaced in full if damaged</li>
          </ul>
        </aside>
      </section>

      {suggestions.length > 0 && (
        <>
        <RibbonDivider />
        <section className="section">
          <Reveal className="section-heading">
            <div><span className="eyebrow">ADD A LITTLE MORE</span><h2>Goes well <i>with these.</i></h2></div>
            <Link href="/shop" className="text-link">SHOP ALL</Link>
          </Reveal>
          <RevealGroup className="product-grid">
            {suggestions.map(p => <ProductCard key={p.slug} product={p} listName="Cart upsell" />)}
          </RevealGroup>
        </section>
        </>
      )}

      <SiteFooter />
    </main>
  );
}
