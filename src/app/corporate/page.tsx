import type { Metadata } from "next";
import Link from "next/link";
import { Boxes, Building2, CalendarClock, FileText, MapPinned, Palette } from "lucide-react";
import StoreHeader from "@/components/StoreHeader";
import SiteFooter from "@/components/SiteFooter";
import PageHero from "@/components/PageHero";
import ProductCard from "@/components/ProductCard";
import EnquiryForm from "@/components/EnquiryForm";
import Reveal, { RevealGroup } from "@/components/Reveal";
import { RibbonDivider, Bow } from "@/components/Decor";
import { products } from "@/data/products";
import { BRAND } from "@/lib/site";

export const metadata: Metadata = {
  title: "Corporate gifting",
  description: "Branded, bulk-ready corporate gifting with GST invoicing, logo branding and delivery to multiple addresses across India.",
  alternates: { canonical: "/corporate" }
};

const STEPS = [
  { icon: FileText, title: "Tell us the brief", body: "Who the gifts are for, roughly how many, and your budget per gift." },
  { icon: Palette, title: "We send options", body: "Three curated directions with photos, pricing and branding mock-ups — within 24 hours." },
  { icon: Boxes, title: "You approve", body: "Pick one, confirm the artwork, pay 50% advance and we start packing." },
  { icon: MapPinned, title: "We deliver", body: "One address or two hundred. Send us a sheet and we handle the dispatch." }
];

export default function CorporatePage() {
  const bulkReady = products.filter(p => p.tags?.includes("Bulk ready")).slice(0, 4);

  return (
    <main>
      <StoreHeader />
      <PageHero
        eyebrow="FOR TEAMS, CLIENTS & BIG MOMENTS"
        title="Thoughtful gifting."
        accent="At every scale."
        lead="Diwali for 400 people, a welcome box for every new joiner, or something memorable for the clients who matter. Minimum order 25 pieces."
        tone="vivid"
        crumbs={[{ label: "Corporate" }]}
      />

      <section className="section corp-steps">
        <Reveal className="section-heading">
          <div><span className="eyebrow">HOW IT WORKS</span><h2>Four steps, <i>no chasing.</i></h2></div>
        </Reveal>
        <RevealGroup className="step-grid" step={80}>
          {STEPS.map((step, i) => (
            <div className="step-card" key={step.title}>
              <span className="step-num">0{i + 1}</span>
              <step.icon size={20} />
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </div>
          ))}
        </RevealGroup>
      </section>

      <RibbonDivider />

      <section className="corp-split">
        <Reveal className="corp-split__copy">
          <span className="eyebrow">WHAT&apos;S INCLUDED</span>
          <h2>Built for <i>procurement, not just taste.</i></h2>
          <ul className="tick-list">
            <li><Building2 size={15} /> GST invoice in your company&apos;s name, with the GSTIN on it</li>
            <li><Palette size={15} /> Your logo printed on the box, the band or the card</li>
            <li><MapPinned size={15} /> Delivery to one office or to every employee&apos;s home address</li>
            <li><CalendarClock size={15} /> Festival cut-off dates confirmed in writing before you commit</li>
            <li><Boxes size={15} /> Volume pricing from 25 pieces, better from 100</li>
            <li><FileText size={15} /> One point of contact from brief to delivery</li>
          </ul>
          <p className="small-print">
            Planning Diwali? Start by August — courier networks and packaging both get tight after September.
          </p>
        </Reveal>
        <Reveal className="corp-split__art" delay={90}>
          <div className="corp-box">GA<span>{BRAND.name.toUpperCase()}</span></div>
          <Bow size={130} />
        </Reveal>
      </section>

      <section className="section" id="enquiry">
        <Reveal className="section-heading">
          <div><span className="eyebrow">GET A QUOTE</span><h2>Tell us what you <i>have in mind.</i></h2></div>
        </Reveal>
        <Reveal className="form-shell"><EnquiryForm kind="corporate" /></Reveal>
      </section>

      {bulkReady.length > 0 && (
        <section className="section">
          <Reveal className="section-heading">
            <div><span className="eyebrow">POPULAR FOR TEAMS</span><h2>Bulk-ready <i>favourites.</i></h2></div>
            <Link href="/shop?category=Corporate%20gifting" className="text-link">SEE ALL</Link>
          </Reveal>
          <RevealGroup className="product-grid">
            {bulkReady.map(p => <ProductCard key={p.slug} product={p} listName="Corporate" />)}
          </RevealGroup>
        </section>
      )}

      <SiteFooter />
    </main>
  );
}
