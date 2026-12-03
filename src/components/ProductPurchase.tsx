"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Check, Gift, MessageSquare, Minus, Plus, ShieldCheck, Truck } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatPrice, type Product } from "@/data/products";
import { GIFT_WRAPS, checkPincode, waLink, BRAND } from "@/lib/site";
import { analytics, itemOf } from "@/lib/analytics";
import { burstFrom } from "@/lib/confetti";

const MAX_MESSAGE = 180;
const MAX_NAME = 24;

export default function ProductPurchase({ product }: { product: Product }) {
  const { add } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [wrap, setWrap] = useState<string>("classic");
  const [note, setNote] = useState("");
  const [personalName, setPersonalName] = useState("");
  const [hidePrice, setHidePrice] = useState(true);
  const [pincode, setPincode] = useState("");
  const [pinResult, setPinResult] = useState<ReturnType<typeof checkPincode> | null>(null);
  const [added, setAdded] = useState(false);

  const soldOut = product.stock === 0;
  const lowStock = product.stock > 0 && product.stock <= 10;
  const canName = product.personalisation?.includes("name");
  const canMessage = product.personalisation?.includes("message") ?? true;

  const wrapOption = GIFT_WRAPS.find(w => w.id === wrap) ?? GIFT_WRAPS[0];
  const total = useMemo(
    () => (product.price + wrapOption.price) * quantity,
    [product.price, wrapOption.price, quantity]
  );

  useEffect(() => { analytics.viewItem(itemOf(product)); }, [product]);

  function submitPincode(e: React.FormEvent) {
    e.preventDefault();
    const result = checkPincode(pincode);
    setPinResult(result);
    analytics.pincode(pincode, result.ok);
  }

  function addToBag(e: React.MouseEvent<HTMLButtonElement>) {
    if (soldOut) return;
    const parts = [
      canName && personalName ? `Name: ${personalName}` : "",
      note ? `Message: ${note}` : "",
      `Wrap: ${wrapOption.label}`,
      hidePrice ? "Hide price from recipient" : ""
    ].filter(Boolean);
    add(product, quantity, { giftWrap: wrap !== "none", note: parts.join(" · ") });
    analytics.addToCart(itemOf(product, quantity));
    analytics.giftWrap(wrapOption.id);
    burstFrom(e.currentTarget, { count: 64, power: 1.05 });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 3200);
  }

  return (
    <div className="purchase-panel">
      {lowStock && <p className="stock-note"><ShieldCheck size={14} /> Only {product.stock} left — these go quickly.</p>}
      {soldOut && (
        <p className="stock-note stock-note--out">
          Sold out for now. <a href={waLink(`Hi ${BRAND.name}, when is "${product.name}" back in stock?`)} target="_blank" rel="noopener">Ask us when it&apos;s back →</a>
        </p>
      )}

      {/* gift wrap */}
      <fieldset className="opt-block">
        <legend><Gift size={14} /> GIFT WRAP</legend>
        <div className="wrap-grid">
          {GIFT_WRAPS.map(option => (
            <button
              key={option.id}
              type="button"
              className={`wrap-chip ${wrap === option.id ? "is-on" : ""}`}
              onClick={() => setWrap(option.id)}
              aria-pressed={wrap === option.id}
            >
              <span className="wrap-swatch" style={{ background: option.swatch }} />
              <span className="wrap-copy">
                <b>{option.label}</b>
                <small>{option.note}</small>
              </span>
              <span className="wrap-price">{option.price ? `+${formatPrice(option.price)}` : "Free"}</span>
            </button>
          ))}
        </div>
      </fieldset>

      {/* personalisation */}
      {(canName || canMessage) && (
        <fieldset className="opt-block">
          <legend><MessageSquare size={14} /> MAKE IT THEIRS</legend>
          {canName && (
            <label className="field">
              <span>Name or initials to print <em>optional</em></span>
              <input
                value={personalName}
                onChange={e => setPersonalName(e.target.value.slice(0, MAX_NAME))}
                placeholder="e.g. Ananya"
                maxLength={MAX_NAME}
              />
              <small>{personalName.length}/{MAX_NAME}</small>
            </label>
          )}
          {canMessage && (
            <label className="field">
              <span>Gift message card <em>optional</em></span>
              <textarea
                value={note}
                onChange={e => setNote(e.target.value.slice(0, MAX_MESSAGE))}
                maxLength={MAX_MESSAGE}
                placeholder="Write a little something from the heart…"
              />
              <small>{note.length}/{MAX_MESSAGE} · handwritten on a card, tucked inside</small>
            </label>
          )}
          <label className="switch-row">
            <input type="checkbox" checked={hidePrice} onChange={e => setHidePrice(e.target.checked)} />
            <span>Hide the price from the recipient <em>recommended</em></span>
          </label>
        </fieldset>
      )}

      {/* delivery check */}
      <fieldset className="opt-block">
        <legend><Truck size={14} /> DELIVERY</legend>
        <form className="pin-row" onSubmit={submitPincode}>
          <input
            inputMode="numeric"
            value={pincode}
            onChange={e => { setPincode(e.target.value.replace(/\D/g, "").slice(0, 6)); setPinResult(null); }}
            placeholder="Delivery pincode"
            aria-label="Delivery pincode"
          />
          <button type="submit" className="pin-check">CHECK</button>
        </form>
        {pinResult && (
          <p className={`pin-result ${pinResult.ok ? "is-ok" : "is-no"}`}>
            {pinResult.ok
              ? <><Check size={13} /> Delivers in {pinResult.days}{pinResult.metro ? " · express available" : ""}</>
              : pinResult.reason}
          </p>
        )}
        <p className="dispatch-note">
          Dispatches in {product.dispatchDays ?? 2} working {(product.dispatchDays ?? 2) === 1 ? "day" : "days"}
          {product.customizable ? " · personalised items take 1–2 days more" : ""}
        </p>
      </fieldset>

      {/* quantity + add */}
      <div className="quantity-row">
        <span>QUANTITY</span>
        <div className="quantity-control">
          <button onClick={() => setQuantity(q => Math.max(1, q - 1))} aria-label="Decrease quantity"><Minus size={13} /></button>
          <span aria-live="polite">{quantity}</span>
          <button onClick={() => setQuantity(q => Math.min(20, q + 1))} aria-label="Increase quantity"><Plus size={13} /></button>
        </div>
      </div>

      <button className="button button-dark add-detail-button" onClick={addToBag} disabled={soldOut}>
        {soldOut ? "SOLD OUT" : <>ADD TO BAG — {formatPrice(total)}</>}
      </button>

      {added && (
        <p className="inline-success" role="status">
          <Check size={14} /> Added to your bag. <Link href="/cart">View bag →</Link>
        </p>
      )}

      <p className="small-print">
        Need 25+ for a team or an event? <Link href="/corporate">Get a bulk quote →</Link>
      </p>
    </div>
  );
}
