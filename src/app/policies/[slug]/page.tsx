import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import StoreHeader from "@/components/StoreHeader";
import SiteFooter from "@/components/SiteFooter";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";
import { RibbonDivider } from "@/components/Decor";
import { POLICIES, policyBySlug } from "@/lib/policies";

export function generateStaticParams() {
  return POLICIES.map(p => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const policy = policyBySlug(slug);
  if (!policy) return { title: "Policy not found" };
  return {
    title: `${policy.title} ${policy.accent}`.trim(),
    description: policy.lead,
    alternates: { canonical: `/policies/${policy.slug}` }
  };
}

export default async function PolicyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const policy = policyBySlug(slug);
  if (!policy) notFound();

  const others = POLICIES.filter(p => p.slug !== policy.slug);

  return (
    <main>
      <StoreHeader />
      <PageHero
        eyebrow={policy.eyebrow}
        title={policy.title}
        accent={policy.accent}
        lead={policy.lead}
        crumbs={[{ label: `${policy.title} ${policy.accent}`.trim() }]}
      />

      <article className="prose-page">
        {policy.sections.map((section, i) => (
          <Reveal key={section.heading} delay={i * 40}>
            <h2>{section.heading}</h2>
            {section.body.map(paragraph => <p key={paragraph.slice(0, 32)}>{paragraph}</p>)}
          </Reveal>
        ))}
        <p className="prose-updated">Last updated {new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}.</p>
      </article>

      <RibbonDivider />

      <section className="section narrow-section">
        <span className="eyebrow">ALSO WORTH READING</span>
        <div className="chip-row" style={{ marginTop: 16 }}>
          {others.map(p => (
            <Link key={p.slug} className="chip" href={`/policies/${p.slug}`}>{`${p.title} ${p.accent}`.trim()}</Link>
          ))}
          <Link className="chip" href="/faq">FAQs</Link>
          <Link className="chip" href="/contact">Contact us</Link>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
