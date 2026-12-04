"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Check, CreditCard, Gift, Lock, MapPin, Truck, User } from "lucide-react";
import StoreHeader from "@/components/StoreHeader";
import SiteFooter from "@/components/SiteFooter";
import PageHero from "@/components/PageHero";
import { RibbonDivider } from "@/components/Decor";
import { useCart } from "@/context/CartContext";
import { formatPrice, imageUrl } from "@/data/products";
import {
  applyCoupon, DELIVERY_OPTIONS, FLAT_SHIPPING, FREE_SHIPPING_ABOVE,
  GIFT_WRAPS, PAYMENT_METHODS, checkPincode
} from "@/lib/site";
import { useCoupons } from "@/hooks/useCoupons";
import { analytics, itemOf } from "@/lib/analytics";
import { celebrate } from "@/lib/confetti";
import { payWithRazorpay, razorpayConfigured } from "@/lib/integrations/razorpayCheckout";

type Address = {
  name: string; email: string; phone: string;
  line1: string; line2: string; city: string; state: string; pincode: string; landmark: string;
};

const EMPTY_ADDRESS: Address = {
  name: "", email: "", phone: "", line1: "", line2: "", city: "", state: "", pincode: "", landmark: ""
};

const STEPS = ["Your details", "Delivery", "Gift options", "Payment"];

export default function CheckoutPage() {
  const cart = useCart();
  const { lines, subtotal, wrapTotal, coupon, giftMessage, hidePrice } = cart;

  const [step, setStep] = useState(0);
  const [address, setAddress] = useState<Address>(EMPTY_ADDRESS);
  const [sendDirect, setSendDirect] = useState(false);
  const [recipient, setRecipient] = useState({ name: "", phone: "", line1: "", line2: "", city: "", state: "", pincode: "" });
  const [delivery, setDelivery] = useState("standard");
  const coupons = useCoupons();
  const [deliveryDate, setDeliveryDate] = useState("");
  const [payment, setPayment] = useState("upi");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");
  const [notice, setNotice] = useState("");
  const [paymentPending, setPaymentPending] = useState(false);

  const goods = subtotal + wrapTotal;
  const discountResult = coupon ? applyCoupon(coupon, goods, coupons) : null;
  const discount = discountResult?.ok ? discountResult.discount : 0;
  const freeShip = discountResult?.ok ? discountResult.freeShipping : false;

  const deliveryOption = DELIVERY_OPTIONS.find(o => o.id === delivery) ?? DELIVERY_OPTIONS[0];
  const shipping = freeShip ? 0
    : delivery === "standard" ? (goods >= FREE_SHIPPING_ABOVE ? 0 : FLAT_SHIPPING)
    : deliveryOption.flat;
  const total = Math.max(0, goods + shipping - discount);

  const items = useMemo(
    () => lines.map(l => itemOf({ slug: l.slug, name: l.name ?? l.slug, category: l.category, price: l.price }, l.quantity)),
    [lines]
  );

  useEffect(() => { if (lines.length) analytics.beginCheckout(total, items); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  const minDate = new Date(Date.now() + 3 * 864e5).toISOString().slice(0, 10);

  function validateStep(index: number) {
    const next: Record<string, string> = {};
    if (index === 0) {
      if (!address.name.trim()) next.name = "Tell us who to address this to";
      if (!/^\S+@\S+\.\S+$/.test(address.email)) next.email = "A valid email, so we can send the confirmation";
      if (!/^[6-9]\d{9}$/.test(address.phone)) next.phone = "A 10-digit Indian mobile number";
    }
    if (index === 1) {
      if (!address.line1.trim()) next.line1 = "Flat, house or building";
      if (!address.city.trim()) next.city = "City";
      if (!address.state.trim()) next.state = "State";
      if (!/^\d{6}$/.test(address.pincode)) next.pincode = "6-digit pincode";
      else if (!checkPincode(address.pincode).ok) next.pincode = "We don't deliver to this pincode yet";
      if (delivery === "scheduled" && !deliveryDate) next.deliveryDate = "Pick the date it should arrive";
    }
    if (index === 2 && sendDirect) {
      if (!recipient.name.trim()) next.rname = "Who is receiving it?";
      if (!recipient.line1.trim()) next.rline1 = "Their address";
      if (!recipient.city.trim()) next.rcity = "City";
      if (!/^\d{6}$/.test(recipient.pincode)) next.rpincode = "6-digit pincode";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function next() {
    if (!validateStep(step)) return;
    if (step === 1) analytics.addShippingInfo(total, deliveryOption.label, items);
    if (step === 2) analytics.addPaymentInfo(total, payment, items);
    setStep(s => Math.min(STEPS.length - 1, s + 1));
    window.scrollTo({ top: 180, behavior: "smooth" });
  }

  async function placeOrder() {
    if (!validateStep(2)) { setStep(2); return; }
    setBusy(true);
    setNotice("");
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          address,
          recipient: sendDirect ? recipient : null,
          lines: lines.map(l => ({ slug: l.slug, quantity: l.quantity, giftWrap: l.wrap !== "none", wrap: l.wrap, note: l.note })),
          deliveryMethod: delivery,
          requestedDeliveryDate: delivery === "scheduled" ? deliveryDate : null,
          coupon,
          giftMessage,
          hidePrice,
          paymentMethod: payment
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "We couldn't place that order.");
      /* order is recorded and priced server-side; now take the money */
      const paid = await payWithRazorpay({
        orderNumber: data.orderNumber,
        name: address.name,
        email: address.email,
        phone: address.phone
      });

      if (paid.status === "dismissed") {
        setNotice(`Payment was cancelled. Your order ${data.orderNumber} is saved — we've emailed you a payment link.`);
        setPaymentPending(true);
        setOrderNumber(data.orderNumber);
        cart.clear();
        return;
      }
      if (paid.status === "failed") {
        setNotice(paid.message ?? "That payment could not be verified. Please try again.");
        return;
      }

      analytics.purchase(data.orderNumber, total, shipping, items);
      setPaymentPending(paid.status === "pending");
      setOrderNumber(data.orderNumber);
      cart.clear();
      celebrate();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  /* ── confirmation ── */
  if (orderNumber) {
    return (
      <main>
        <StoreHeader />
        <section className="order-done">
          <Gift size={34} />
          <span className="eyebrow">ORDER RECEIVED</span>
          <h1>Thank you for choosing <i>Gift Affairs.</i></h1>
          <p>
            Your order reference is <strong>{orderNumber}</strong>. A confirmation is on its way to{" "}
            <strong>{address.email}</strong>, and we&apos;ll message you the tracking link as soon as it ships.
          </p>
          {paymentPending && (
            <p className="order-done__pending">
              Payment is still outstanding on this order — we&apos;ll send a secure payment link to your email shortly.
            </p>
          )}
          <div className="order-done__actions">
            <Link href="/track" className="button button-dark">TRACK THIS ORDER</Link>
            <Link href="/shop" className="button button-light">CONTINUE SHOPPING</Link>
          </div>
        </section>
        <RibbonDivider />
        <SiteFooter />
      </main>
    );
  }

  if (lines.length === 0) {
    return (
      <main>
        <StoreHeader />
        <PageHero eyebrow="CHECKOUT" title="Your bag is" accent="empty." crumbs={[{ label: "Checkout" }]} />
        <section className="cart-empty">
          <Gift size={30} />
          <p>Add a gift and we&apos;ll get it on its way.</p>
          <Link href="/shop" className="button button-dark">EXPLORE THE GIFTS</Link>
        </section>
        <SiteFooter />
      </main>
    );
  }

  const field = (
    key: keyof Address, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}
  ) => (
    <label className="field">
      <span>{label}</span>
      <input
        value={address[key]}
        onChange={e => setAddress(a => ({ ...a, [key]: e.target.value }))}
        aria-invalid={Boolean(errors[key])}
        {...props}
      />
      {errors[key] && <small className="field-error">{errors[key]}</small>}
    </label>
  );

  return (
    <main>
      <StoreHeader />
      <PageHero
        eyebrow="CHECKOUT"
        title="Nearly"
        accent="there."
        crumbs={[{ label: "Bag", href: "/cart" }, { label: "Checkout" }]}
      />

      <ol className="steps" aria-label="Checkout steps">
        {STEPS.map((label, i) => (
          <li key={label} className={i === step ? "is-now" : i < step ? "is-done" : ""}>
            <button onClick={() => i < step && setStep(i)} disabled={i > step}>
              <span className="steps__dot">{i < step ? <Check size={11} strokeWidth={3} /> : i + 1}</span>
              {label}
            </button>
          </li>
        ))}
      </ol>

      <section className="checkout-layout">
        <div className="checkout-main">
          {step === 0 && (
            <section className="checkout-block">
              <h2><User size={15} /> Your details</h2>
              <p className="block-note">We use these for the order confirmation and delivery updates only.</p>
              <div className="field-grid">
                {field("name", "Full name", { placeholder: "Your name", autoComplete: "name" })}
                {field("email", "Email", { type: "email", placeholder: "you@example.com", autoComplete: "email" })}
                {field("phone", "Mobile number", { inputMode: "numeric", placeholder: "10-digit number", maxLength: 10, autoComplete: "tel" })}
              </div>
            </section>
          )}

          {step === 1 && (
            <section className="checkout-block">
              <h2><MapPin size={15} /> Delivery address</h2>
              <div className="field-grid">
                {field("line1", "Flat, house, building", { placeholder: "House / flat number, building" })}
                {field("line2", "Area, street", { placeholder: "Area, street, sector" })}
                {field("city", "City", { placeholder: "City" })}
                {field("state", "State", { placeholder: "State" })}
                {field("pincode", "Pincode", { inputMode: "numeric", maxLength: 6, placeholder: "6-digit pincode" })}
                {field("landmark", "Landmark", { placeholder: "Optional" })}
              </div>

              <h3 className="block-sub"><Truck size={14} /> How should it arrive?</h3>
              <div className="delivery-options">
                {DELIVERY_OPTIONS.map(option => {
                  const cost = freeShip ? 0
                    : option.id === "standard" ? (goods >= FREE_SHIPPING_ABOVE ? 0 : FLAT_SHIPPING)
                    : option.flat;
                  return (
                    <label key={option.id} className={`delivery-option ${delivery === option.id ? "selected" : ""}`}>
                      <input type="radio" name="delivery" checked={delivery === option.id} onChange={() => setDelivery(option.id)} />
                      <span className="delivery-icon"><Truck size={15} /></span>
                      <span className="delivery-copy">
                        <strong>{option.label}</strong>
                        <small>{option.note}</small>
                      </span>
                      <span className="delivery-price">{cost === 0 ? "Free" : formatPrice(cost)}</span>
                    </label>
                  );
                })}
              </div>

              {delivery === "scheduled" && (
                <label className="field gift-date-field">
                  <span>Delivery date <em>at least 3 days ahead</em></span>
                  <input type="date" min={minDate} value={deliveryDate} onChange={e => setDeliveryDate(e.target.value)} />
                  {errors.deliveryDate && <small className="field-error">{errors.deliveryDate}</small>}
                </label>
              )}
            </section>
          )}

          {step === 2 && (
            <section className="checkout-block">
              <h2><Gift size={15} /> Gift options</h2>

              <label className="switch-row">
                <input type="checkbox" checked={sendDirect} onChange={e => setSendDirect(e.target.checked)} />
                <span>Send this straight to the recipient at a different address</span>
              </label>

              {sendDirect && (
                <div className="field-grid recipient-grid">
                  <label className="field">
                    <span>Recipient&apos;s name</span>
                    <input value={recipient.name} onChange={e => setRecipient(r => ({ ...r, name: e.target.value }))} aria-invalid={Boolean(errors.rname)} />
                    {errors.rname && <small className="field-error">{errors.rname}</small>}
                  </label>
                  <label className="field">
                    <span>Their mobile <em>for the courier</em></span>
                    <input inputMode="numeric" maxLength={10} value={recipient.phone} onChange={e => setRecipient(r => ({ ...r, phone: e.target.value.replace(/\D/g, "") }))} />
                  </label>
                  <label className="field">
                    <span>Flat, house, building</span>
                    <input value={recipient.line1} onChange={e => setRecipient(r => ({ ...r, line1: e.target.value }))} aria-invalid={Boolean(errors.rline1)} />
                    {errors.rline1 && <small className="field-error">{errors.rline1}</small>}
                  </label>
                  <label className="field">
                    <span>Area, street</span>
                    <input value={recipient.line2} onChange={e => setRecipient(r => ({ ...r, line2: e.target.value }))} />
                  </label>
                  <label className="field">
                    <span>City</span>
                    <input value={recipient.city} onChange={e => setRecipient(r => ({ ...r, city: e.target.value }))} aria-invalid={Boolean(errors.rcity)} />
                    {errors.rcity && <small className="field-error">{errors.rcity}</small>}
                  </label>
                  <label className="field">
                    <span>State</span>
                    <input value={recipient.state} onChange={e => setRecipient(r => ({ ...r, state: e.target.value }))} />
                  </label>
                  <label className="field">
                    <span>Pincode</span>
                    <input inputMode="numeric" maxLength={6} value={recipient.pincode} onChange={e => setRecipient(r => ({ ...r, pincode: e.target.value.replace(/\D/g, "") }))} aria-invalid={Boolean(errors.rpincode)} />
                    {errors.rpincode && <small className="field-error">{errors.rpincode}</small>}
                  </label>
                </div>
              )}

              <label className="field">
                <span>Gift message <em>handwritten on a card</em></span>
                <textarea value={giftMessage} onChange={e => cart.setGiftMessage(e.target.value.slice(0, 300))} maxLength={300} />
                <small>{giftMessage.length}/300</small>
              </label>

              <label className="switch-row">
                <input type="checkbox" checked={hidePrice} onChange={e => cart.setHidePrice(e.target.checked)} />
                <span>Hide the price from the recipient <em>recommended</em></span>
              </label>

              <div className="notice">
                <Gift size={14} />
                <span>Every parcel ships with a price-free packing slip. Your GST invoice is emailed to you only.</span>
              </div>
            </section>
          )}

          {step === 3 && (
            <section className="checkout-block">
              <h2><CreditCard size={15} /> Payment</h2>
              <div className="delivery-options">
                {PAYMENT_METHODS.map(method => (
                  <label key={method.id} className={`delivery-option ${payment === method.id ? "selected" : ""}`}>
                    <input type="radio" name="payment" checked={payment === method.id} onChange={() => setPayment(method.id)} />
                    <span className="delivery-icon"><CreditCard size={15} /></span>
                    <span className="delivery-copy"><strong>{method.label}</strong><small>{method.note}</small></span>
                  </label>
                ))}
              </div>

              <div className="notice">
                <Lock size={14} />
                <span>
                  {razorpayConfigured()
                    ? <>Payments are secured by Razorpay. You&apos;ll complete payment in a secure window on the next step; we never see your card or UPI details.</>
                    : <>Razorpay is wired into this checkout but not yet activated — add <code>RAZORPAY_KEY_ID</code> and <code>RAZORPAY_KEY_SECRET</code> to go live. Until then your order is recorded as <strong>payment pending</strong> and we&apos;ll send a payment link.</>}
                </span>
              </div>

              {notice && <p className="field-error block-error">{notice}</p>}

              <button className="button button-dark checkout-place" onClick={placeOrder} disabled={busy}>
                {busy ? "PLACING YOUR ORDER…" : razorpayConfigured() ? `PAY ${formatPrice(total)} SECURELY` : `PLACE ORDER — ${formatPrice(total)}`}
              </button>
              <p className="small-print">
                By placing this order you agree to our <Link href="/policies/terms">terms</Link> and{" "}
                <Link href="/policies/refund">refund policy</Link>.
              </p>
            </section>
          )}

          <div className="checkout-nav">
            {step > 0 && <button className="button button-light" onClick={() => setStep(s => s - 1)}>BACK</button>}
            {step < STEPS.length - 1 && <button className="button button-dark" onClick={next}>CONTINUE</button>}
          </div>
        </div>

        <aside className="checkout-summary">
          <h2>Your gift bag</h2>
          <ul className="summary-items">
            {lines.map(line => {
              const wrap = GIFT_WRAPS.find(w => w.id === line.wrap) ?? GIFT_WRAPS[0];
              return (
                <li key={line.slug}>
                  <img src={imageUrl(line.image || "photo-1549465220-1a8b9238cd48", 160)} alt="" aria-hidden="true" />
                  <div>
                    <strong>{line.name ?? line.slug}</strong>
                    <small>Qty {line.quantity}{wrap.id !== "none" ? ` · ${wrap.label}` : ""}</small>
                  </div>
                  <span>{formatPrice(((line.price ?? 0) + wrap.price) * line.quantity)}</span>
                </li>
              );
            })}
          </ul>
          <dl className="summary-lines">
            <div><dt>Subtotal</dt><dd>{formatPrice(subtotal)}</dd></div>
            {wrapTotal > 0 && <div><dt>Gift wrap</dt><dd>{formatPrice(wrapTotal)}</dd></div>}
            <div><dt>Delivery</dt><dd>{shipping === 0 ? "Free" : formatPrice(shipping)}</dd></div>
            {discount > 0 && <div className="is-discount"><dt>Discount ({coupon})</dt><dd>−{formatPrice(discount)}</dd></div>}
            <div className="summary-total"><dt>Total</dt><dd>{formatPrice(total)}</dd></div>
          </dl>
          <p className="summary-tax">Inclusive of all taxes.</p>
          <Link href="/cart" className="text-link">← EDIT BAG</Link>
        </aside>
      </section>

      <SiteFooter />
    </main>
  );
}
