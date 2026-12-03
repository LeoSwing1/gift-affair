import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import StoreHeader from "@/components/StoreHeader";
import SiteFooter from "@/components/SiteFooter";
import PageHero from "@/components/PageHero";
import ProductCard from "@/components/ProductCard";
import Reveal, { RevealGroup } from "@/components/Reveal";
import { RibbonDivider } from "@/components/Decor";
import { OCCASION_PAGES, BRAND } from "@/lib/site";
import { products, RECIPIENTS } from "@/data/products";

export function generateStaticParams() {
  return OCCASION_PAGES.map(o => ({ slug: o.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const occasion = OCCASION_PAGES.find(o => o.slug === slug);
  if (!occasion) return { title: "Occasion not found" };
  return {
    title: `${occasion.title} gifts`,
    description: `${occasion.blurb} Curated ${occasion.title.toLowerCase()} gifts from ${BRAND.name}, delivered across India.`,
    alternates: { canonical: `/occasions/${occasion.slug}` }
  };
}

export default async function OccasionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const occasion = OCCASION_PAGES.find(o => o.slug === slug);
  if (!occasion) notFound();

  const matches = products.filter(p => p.occasions.includes(occasion.title));
  const others = OCCASION_PAGES.filter(o => o.slug !== occasion.slug).slice(0, 5);

  return (
    <main>
      <StoreHeader />
      <PageHero
        eyebrow={occasion.sub.toUpperCase()}
        title={`${occasion.title} gifts`}
        lead={occasion.blurb}
        tone="vivid"
        crumbs={[{ label: "Occasions", href: "/occasions" }, { label: occasion.title }]}
      />

      <section className="section">
        <Reveal className="section-heading">
          <div>
            <span className="eyebrow">{matches.length} GIFTS</span>
            <h2>Chosen for <i>{occasion.title.toLowerCase()}.</i></h2>
          </div>
          <Link href={`/shop?occasion=${encodeURIComponent(occasion.title)}`} className="text-link">
            OPEN IN SHOP WITH FILTERS
          </Link>
        </Reveal>

        {matches.length ? (
          <RevealGroup className="product-grid" step={55}>
            {matches.map(p => <ProductCard key={p.slug} product={p} listName={`Occasion: ${occasion.title}`} />)}
          </RevealGroup>
        ) : (
          <div className="empty-state">Nothing here yet — <Link href="/shop">browse everything</Link> instead.</div>
        )}
      </section>

      <section className="section narrow-section">
        <Reveal>
          <span className="eyebrow">NOT SURE WHO IT&apos;S FOR?</span>
          <h2 className="narrow-h2">Browse by <i>person.</i></h2>
          <div className="chip-row">
            {RECIPIENTS.map(r => (
              <Link key={r} className="chip" href={`/shop?for=${encodeURIComponent(r)}`}>{r}</Link>
            ))}
          </div>
        </Reveal>
      </section>

      <RibbonDivider />

      <section className="section">
        <Reveal className="section-heading">
          <div><span className="eyebrow">OTHER MOMENTS</span><h2>Also worth <i>marking.</i></h2></div>
        </Reveal>
        <div className="chip-row">
          {others.map(o => <Link key={o.slug} className="chip" href={`/occasions/${o.slug}`}>{o.title}</Link>)}
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
