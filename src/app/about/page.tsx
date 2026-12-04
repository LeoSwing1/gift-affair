import type { Metadata } from "next";
import Link from "next/link";
import { Hand, HeartHandshake, PackageCheck, Sparkles } from "lucide-react";
import StoreHeader from "@/components/StoreHeader";
import SiteFooter from "@/components/SiteFooter";
import PageHero from "@/components/PageHero";
import Reveal, { RevealGroup } from "@/components/Reveal";
import StatsBand from "@/components/StatsBand";
import ParticleField from "@/components/ParticleField";
import ReviewsSection from "@/components/ReviewsSection";
import { RibbonDivider, Bow, KnotRule } from "@/components/Decor";
import { BRAND, TRUST } from "@/lib/site";
import { imageUrl } from "@/data/products";

export const metadata: Metadata = {
  title: "About us",
  description: `${BRAND.name} is a gifting studio in ${BRAND.city}, making gifts that feel considered rather than bought.`,
  alternates: { canonical: "/about" }
};

const VALUES = [
  { icon: Hand, title: "Hand-finished", body: "Every box is packed, wrapped and tied by our own team. Nothing goes out that we wouldn't send ourselves." },
  { icon: HeartHandshake, title: "Honest about dates", body: "We'd rather tell you a gift can't reach by Tuesday than promise it and quietly miss." },
  { icon: PackageCheck, title: "The price stays yours", body: "A price-free packing slip in every parcel. The invoice goes to you, by email, only." },
  { icon: Sparkles, title: "Considered, not clever", body: "We pick things people actually keep — not novelties that are funny once and gone by Friday." }
];

export default function AboutPage() {
  return (
    <main>
      <StoreHeader />
      <PageHero
        eyebrow="WHO WE ARE"
        title="Gifting, taken"
        accent="seriously."
        lead={`A small gifting studio in ${BRAND.city}, making the kind of gift people remember who sent it.`}
        crumbs={[{ label: "About" }]}
      />

      <section className="about-split">
        <Reveal className="about-copy">
          <span className="eyebrow">WHY WE STARTED</span>
          <h2>Most gifts are bought <i>in a hurry.</i></h2>
          <p>
            The occasion arrives, the shortlist is thin, and what ends up in the box is whatever could be
            delivered in time. The person opening it can usually tell.
          </p>
          <p>
            We started {BRAND.name} to make the other kind — gifts that are chosen rather than grabbed,
            wrapped properly, and timed so they land on the right day. Fewer options, better ones.
          </p>
          <KnotRule />
          <p>
            We pack from {BRAND.city} and deliver across India, for birthdays and weddings and the Tuesday
            when someone just needed a lift. If you&apos;re not sure what to send, message us — that part is free.
          </p>
          <Link href="/shop" className="button button-dark">SEE THE COLLECTION</Link>
        </Reveal>

        <Reveal className="about-art" delay={90}>
          <img src={imageUrl("photo-1549465220-1a8b9238cd48", 900)} alt="Gifts being packed and wrapped" loading="lazy" />
          <div className="about-art__badge"><Bow size={110} /></div>
        </Reveal>
      </section>

      <StatsBand />

      <RibbonDivider />

      <section className="section">
        <Reveal className="section-heading">
          <div><span className="eyebrow">HOW WE WORK</span><h2>Four things we <i>don&apos;t bend on.</i></h2></div>
        </Reveal>
        <RevealGroup className="step-grid" step={80}>
          {VALUES.map(value => (
            <div className="step-card" key={value.title}>
              <value.icon size={20} />
              <h3>{value.title}</h3>
              <p>{value.body}</p>
            </div>
          ))}
        </RevealGroup>
      </section>

      <Reveal as="section" className="trust-row">
        {TRUST.map(t => <div key={t.title}><strong>{t.title.toUpperCase()}</strong><span>{t.note}</span></div>)}
      </Reveal>

      <ReviewsSection />

      <section className="quote-section is-live"><ParticleField />
        <span className="quote-mark">&ldquo;</span>
        <p>The best gifts aren&apos;t just opened.<br /><i>They&apos;re remembered.</i></p>
        <span className="eyebrow">{BRAND.name.toUpperCase()} PROMISE</span>
      </section>

      <SiteFooter />
    </main>
  );
}
