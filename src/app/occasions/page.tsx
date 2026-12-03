import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import StoreHeader from "@/components/StoreHeader";
import SiteFooter from "@/components/SiteFooter";
import PageHero from "@/components/PageHero";
import Reveal, { RevealGroup } from "@/components/Reveal";
import { RibbonDivider } from "@/components/Decor";
import { OCCASION_PAGES, TRUST } from "@/lib/site";
import { imageUrl, products } from "@/data/products";

export const metadata: Metadata = {
  title: "Gifts by occasion",
  description: "Find the right gift for birthdays, anniversaries, weddings, festivals, housewarmings and corporate moments.",
  alternates: { canonical: "/occasions" }
};

export default function OccasionsPage() {
  const countFor = (title: string) => products.filter(p => p.occasions.includes(title)).length;

  return (
    <main>
      <StoreHeader />
      <PageHero
        eyebrow="A GIFT FOR EVERY CHAPTER"
        title="What are we"
        accent="celebrating?"
        lead="Start with the moment, not the product. Pick the occasion and we'll show you what fits."
        crumbs={[{ label: "Occasions" }]}
      />

      <section className="section occasions-index">
        <RevealGroup className="occasion-grid occasion-grid--wide" step={60}>
          {OCCASION_PAGES.map(occasion => (
            <Link className="occasion-card" href={`/occasions/${occasion.slug}`} key={occasion.slug}>
              <img src={imageUrl(occasion.image, 760)} alt={`${occasion.title} gifting`} loading="lazy" />
              <div className="occasion-shade" />
              <div className="occasion-label">
                <span>{occasion.sub}</span>
                <h3>{occasion.title}</h3>
                <small>{countFor(occasion.title)} gifts</small>
              </div>
              <span className="round-arrow"><ArrowUpRight size={15} /></span>
            </Link>
          ))}
        </RevealGroup>
      </section>

      <RibbonDivider />

      <Reveal as="section" className="trust-row">
        {TRUST.map(t => <div key={t.title}><strong>{t.title.toUpperCase()}</strong><span>{t.note}</span></div>)}
      </Reveal>

      <SiteFooter />
    </main>
  );
}
