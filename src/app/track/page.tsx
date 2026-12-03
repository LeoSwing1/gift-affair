"use client";

import Link from "next/link";
import { useState } from "react";
import { PackageSearch, Search } from "lucide-react";
import StoreHeader from "@/components/StoreHeader";
import SiteFooter from "@/components/SiteFooter";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";
import { RibbonDivider } from "@/components/Decor";
import { BRAND, waLink } from "@/lib/site";

const STAGES = ["Order received", "Packed & wrapped", "Handed to courier", "Out for delivery", "Delivered"];

export default function TrackPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "searching" | "none">("idle");

  async function search(e: React.FormEvent) {
    e.preventDefault();
    setState("searching");
    /* Order lookup needs the database and a signed link; until that is live we
       route people to WhatsApp rather than pretend to have a status. */
    window.setTimeout(() => setState("none"), 700);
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
                <input value={orderNumber} onChange={e => setOrderNumber(e.target.value.toUpperCase())} placeholder="GA-XXXXX-XXXX" required />
              </label>
              <label className="field">
                <span>Email used to order</span>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />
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
                Live tracking switches on once the store database and courier account are connected.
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
              <li key={stage}><span>{i + 1}</span>{stage}</li>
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
