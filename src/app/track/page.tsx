"use client";

import Link from "next/link";
import { useState } from "react";
import { PackageSearch, Search, CheckCircle, Circle, Truck, MapPin, Box } from "lucide-react";
import StoreHeader from "@/components/StoreHeader";
import SiteFooter from "@/components/SiteFooter";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";
import { RibbonDivider } from "@/components/Decor";
import { BRAND, waLink } from "@/lib/site";

const STAGES = [
  { id: "PENDING", label: "Order received", icon: PackageSearch },
  { id: "CONFIRMED", label: "Packed & wrapped", icon: Box },
  { id: "PROCESSING", label: "Handed to courier", icon: Truck },
  { id: "SHIPPED", label: "Shipped", icon: Truck },
  { id: "OUT_FOR_DELIVERY", label: "Out for delivery", icon: MapPin },
  { id: "DELIVERED", label: "Delivered", icon: CheckCircle },
] as const;

type OrderStage = typeof STAGES[number]["id"];
type OrderStatus = OrderStage | "CANCELLED" | "RETURNED";

interface TrackResult {
  orderNumber: string;
  status: OrderStatus;
  courier: string;
  trackingUrl: string;
  awb: string;
  createdAt: string;
  items: { name: string; quantity: number; unitPrice: number }[];
  deliveryAddress: Record<string, unknown>;
  recipientAddress: Record<string, unknown> | null;
  deliveryMethod: string;
  requestedDeliveryDate: string | null;
}

export default function TrackPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "searching" | "found" | "none">("idle");
  const [result, setResult] = useState<TrackResult | null>(null);

  async function search(e: React.FormEvent) {
    e.preventDefault();
    setState("searching");
    setResult(null);

    try {
      const response = await fetch("/api/order/search", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ orderNumber: orderNumber.trim().toUpperCase(), email: email.trim().toLowerCase() })
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({ error: "Order not found" }));
        if (response.status === 404) {
          setState("none");
        } else {
          console.error("Track error", err);
          setState("none");
        }
        return;
      }

      const data = await response.json();
      setResult(data);
      setState("found");
    } catch {
      setState("none");
    }
  }

  function getStageIndex(status: OrderStatus): number {
    if (status === "CANCELLED" || status === "RETURNED") return -1;
    const idx = STAGES.findIndex(s => s.id === status);
    return idx >= 0 ? idx : STAGES.length - 1;
  }

  const currentStage = result ? getStageIndex(result.status) : -1;

  if (state === "found" && result) {
    return (
      <main>
        <StoreHeader />
        <PageHero
          eyebrow="WHERE IS MY GIFT?"
          title={`Order ${result.orderNumber}`}
          accent={result.status === "DELIVERED" ? "has arrived." : "is on the way."}
          lead={result.status === "DELIVERED"
            ? "Your gift has been delivered. We hope they love it."
            : `Current status: <strong>${result.status.replace(/_/g, " ")}</strong>${result.courier ? ` via <strong>${result.courier}</strong>` : ""}`}
          crumbs={[{ label: "Track order" }]}
        />

        <section className="track-layout">
          <Reveal className="track-result">
            <div className="track-header">
              <h3>Tracking</h3>
              {result.trackingUrl && (
                <a href={result.trackingUrl} target="_blank" rel="noopener" className="button button-ghost">
                  View on courier site
                </a>
              )}
            </div>

            {result.awb && (
              <div className="track-awb">
                <span className="awb-label">AWB</span>
                <code>{result.awb}</code>
              </div>
            )}

            <div className="track-stages">
              <h3>Journey</h3>
              <ol className="stage-list">
                {STAGES.map((stage, i) => {
                  const isComplete = i < currentStage;
                  const isCurrent = i === currentStage && currentStage >= 0 && result.status !== "DELIVERED";
                  const Icon = stage.icon;
                  return (
                    <li key={stage.id} className={isComplete ? "complete" : isCurrent ? "current" : ""}>
                      <div className="stage-marker">
                        {isComplete ? (
                          <CheckCircle size={18} className="stage-done" />
                        ) : isCurrent ? (
                          <div className="stage-pulse" aria-current="step" />
                        ) : (
                          <Circle size={18} className="stage-pending" />
                        )}
                      </div>
                      <div className="stage-content">
                        <p className="stage-label">{stage.label}</p>
                        {isCurrent && <p className="stage-now">HAPPENING NOW</p>}
                      </div>
                    </li>
                  );
                })}
                {result.status === "CANCELLED" && (
                  <li className="cancelled">
                    <div className="stage-marker"><Box size={18} /></div>
                    <div className="stage-content"><p className="stage-label">Order cancelled</p></div>
                  </li>
                )}
                {result.status === "RETURNED" && (
                  <li className="returned">
                    <div className="stage-marker"><PackageSearch size={18} /></div>
                    <div className="stage-content"><p className="stage-label">Returned to sender</p></div>
                  </li>
                )}
              </ol>
            </div>

            <details className="track-details">
              <summary>Order details</summary>
              <dl className="details-grid">
                <div><dt>Order number</dt><dd>{result.orderNumber}</dd></div>
                <div><dt>Placed</dt><dd>{new Date(result.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</dd></div>
                <div><dt>Delivery</dt><dd>{result.deliveryMethod.replace(/_/g, " ")}</dd></div>
                {result.requestedDeliveryDate && (
                  <div><dt>Requested date</dt><dd>{new Date(result.requestedDeliveryDate).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</dd></div>
                )}
              </dl>
              <h4 style={{ marginTop: 16, marginBottom: 8 }}>Items</h4>
              <ul className="details-items">
                {result.items.map((item, i) => (
                  <li key={i}>{item.name} × {item.quantity} <span>{(item.unitPrice * item.quantity).toLocaleString("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 })}</span></li>
                ))}
              </ul>
            </details>
          </Reveal>

          <Reveal className="track-stages-info" delay={80}>
            <h3>What happens after you order</h3>
            <ol>
              {STAGES.map((stage, i) => (
                <li key={stage.id}><span>{i + 1}</span>{stage.label}</li>
              ))}
            </ol>
            <p className="small-print">
              You&apos;ll get an email at each stage, and a courier tracking link once the parcel is picked up.{" "}
              <Link href="/policies/shipping">Full shipping policy →</Link>
            </p>
          </Reveal>
        </section>

        <RibbonDivider />
        <SiteFooter />
      </main>
    );
  }

  return (
    <main>
      <StoreHeader />
      <PageHero
        eyebrow="WHERE IS MY GIFT?"
        title="Track your"
        accent="order."
        lead="Enter your order number and the email you ordered with."
        crumbs={[{ label: "Track order" }]}
      />

      <section className="track-layout">
        <Reveal className="form-shell">
          <form className="enquiry-form" onSubmit={search}>
            <div className="field-grid">
              <label className="field">
                <span>Order number</span>
                <input
                  value={orderNumber}
                  onChange={e => setOrderNumber(e.target.value.toUpperCase())}
                  placeholder="GA-XXXXX-XXXX"
                  required
                  disabled={state === "searching"}
                />
              </label>
              <label className="field">
                <span>Email used to order</span>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  disabled={state === "searching"}
                />
              </label>
            </div>
            <button className="button button-dark" type="submit" disabled={state === "searching"}>
              {state === "searching" ? "LOOKING…" : <>TRACK ORDER <Search size={15} /></>}
            </button>
          </form>

          {state === "none" && (
            <div className="notice" style={{ marginTop: 18 }}>
              <PackageSearch size={15} />
              <span>
                We couldn&apos;t find an order matching <strong>{orderNumber || "that order number"}</strong> and this email.
                <br />
                In the meantime, send us <strong>{orderNumber || "your order number"}</strong> on{" "}
                <a href={waLink(`Hi ${BRAND.name}, can you check order ${orderNumber || "[order number]"}?`)} target="_blank" rel="noopener">WhatsApp</a>{" "}
                and we&apos;ll check it for you straight away.
              </span>
            </div>
          )}
        </Reveal>

        <Reveal className="track-stages" delay={80}>
          <h3>What happens after you order</h3>
          <ol>
            {STAGES.map((stage, i) => (
              <li key={stage.id}><span>{i + 1}</span>{stage.label}</li>
            ))}
          </ol>
          <p className="small-print">
            You&apos;ll get an email at each stage, and a courier tracking link once the parcel is picked up.{" "}
            <Link href="/policies/shipping">Full shipping policy →</Link>
          </p>
        </Reveal>
      </section>

      <RibbonDivider />
      <SiteFooter />
    </main>
  );
}