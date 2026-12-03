import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import StoreHeader from "@/components/StoreHeader";
import SiteFooter from "@/components/SiteFooter";
import PageHero from "@/components/PageHero";
import EnquiryForm from "@/components/EnquiryForm";
import Reveal from "@/components/Reveal";
import { RibbonDivider } from "@/components/Decor";
import { BRAND, waLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact us",
  description: `Questions about an order, a gift or a bulk enquiry? Reach ${BRAND.name} by WhatsApp, phone or email.`,
  alternates: { canonical: "/contact" }
};

export default function ContactPage() {
  return (
    <main>
      <StoreHeader />
      <PageHero
        eyebrow="WE'RE REAL PEOPLE"
        title="Talk to"
        accent="us."
        lead="Stuck on what to send? Order question? Message us — a person reads every one."
        crumbs={[{ label: "Contact" }]}
      />

      <section className="contact-layout">
        <Reveal className="contact-cards">
          <a className="contact-card" href={waLink(`Hi ${BRAND.name}, I have a question.`)} target="_blank" rel="noopener">
            <MessageCircle size={18} />
            <strong>WhatsApp</strong>
            <span>Fastest. Usually answered within the hour.</span>
            <b>{BRAND.phone}</b>
          </a>
          <a className="contact-card" href={`tel:+${BRAND.phoneRaw}`}>
            <Phone size={18} />
            <strong>Call us</strong>
            <span>{BRAND.hours}</span>
            <b>{BRAND.phone}</b>
          </a>
          <a className="contact-card" href={`mailto:${BRAND.email}`}>
            <Mail size={18} />
            <strong>Email</strong>
            <span>For quotes, invoices and anything detailed.</span>
            <b>{BRAND.email}</b>
          </a>
          <div className="contact-card">
            <MapPin size={18} />
            <strong>Where we are</strong>
            <span>{BRAND.city}</span>
            <b><Clock size={12} /> {BRAND.hours}</b>
          </div>
        </Reveal>

        <Reveal className="form-shell" delay={80}>
          <h2>Send a message</h2>
          <EnquiryForm kind="contact" />
        </Reveal>
      </section>

      <RibbonDivider />
      <SiteFooter />
    </main>
  );
}
