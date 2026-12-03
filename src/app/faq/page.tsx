import type { Metadata } from "next";
import Link from "next/link";
import StoreHeader from "@/components/StoreHeader";
import SiteFooter from "@/components/SiteFooter";
import PageHero from "@/components/PageHero";
import Accordion from "@/components/Accordion";
import Reveal from "@/components/Reveal";
import { RibbonDivider } from "@/components/Decor";
import { FAQS, BRAND, waLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Frequently asked questions",
  description: "Delivery times, gift wrapping, hiding the price, personalisation, bulk orders and returns — answered.",
  alternates: { canonical: "/faq" }
};

export default function FaqPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map(f => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a }
    }))
  };

  return (
    <main>
      <StoreHeader />
      <PageHero
        eyebrow="GOOD QUESTIONS"
        title="Everything you"
        accent="might ask."
        lead="And if it isn't here, message us — we answer quickly."
        crumbs={[{ label: "FAQs" }]}
      />

      <section className="faq-layout">
        <Reveal className="faq-main">
          <Accordion items={FAQS.map(f => ({ title: f.q, body: <p>{f.a}</p> }))} openFirst />
        </Reveal>

        <Reveal className="faq-aside" delay={80}>
          <h3>Still stuck?</h3>
          <p>A real person reads every message, usually within the hour on working days.</p>
          <a className="button button-dark" href={waLink(`Hi ${BRAND.name}, I have a question.`)} target="_blank" rel="noopener">
            MESSAGE ON WHATSAPP
          </a>
          <Link className="text-link" href="/contact">Or send us an email →</Link>
        </Reveal>
      </section>

      <RibbonDivider />
      <SiteFooter />
      <script type="application/ld+json" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </main>
  );
}
