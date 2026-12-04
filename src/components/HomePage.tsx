"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Gift, Heart, Menu, Search, ShoppingBag, Sparkles, X } from "lucide-react";
import Link from "next/link";
import StoreHeader from "@/components/StoreHeader";
import SiteFooter from "@/components/SiteFooter";
import ProductCard from "@/components/ProductCard";
import { RibbonDivider, RibbonArc, ConfettiField, OrbitStars } from "@/components/Decor";
import StatsBand from "@/components/StatsBand";
import ParticleField from "@/components/ParticleField";
import ReviewsSection from "@/components/ReviewsSection";
import { products as catalogue, formatPrice, imageUrl } from "@/data/products";
import { useCart } from "@/context/CartContext";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const occasions = [
  { title: "Birthday", slug: "birthday", sub: "Make their day", image: "photo-1513201099705-a9746e1e201f", tone: "pink" },
  { title: "Wedding", slug: "wedding", sub: "For the forever", image: "photo-1519741497674-611481863552", tone: "peach" },
  { title: "Festivals", slug: "festivals", sub: "Celebrate together", image: "photo-1607344645866-009c320b63e0", tone: "violet" },
  { title: "Thank You", slug: "thank-you", sub: "A little gratitude", image: "photo-1513475382585-d06e58bcb0e0", tone: "gold" },
];

function photo(id: string, width = 900) {
  return `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;
}

function RibbonIntro({ onFinish }: { onFinish: () => void }) {
  const overlay = useRef<HTMLDivElement>(null);
  const bowLeft = useRef<SVGPathElement>(null);
  const bowRight = useRef<SVGPathElement>(null);
  const tailLeft = useRef<SVGPathElement>(null);
  const tailRight = useRef<SVGPathElement>(null);
  const knot = useRef<SVGGElement>(null);
  const [gone, setGone] = useState(false);
  const [opening, setOpening] = useState(false);

  const close = useCallback(() => {
    document.body.classList.remove("intro-locked");
    setGone(true);
    onFinish();
  }, [onFinish]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { close(); return; }
    document.body.classList.add("intro-locked");
    return () => document.body.classList.remove("intro-locked");
  }, [close]);

  const unwrap = useCallback(() => {
    if (opening) return;
    setOpening(true);
    const tl = gsap.timeline({ onComplete: close });
    tl.to(".intro-copy", { y: -46, opacity: 0, duration: 0.34, ease: "power2.out" }, 0)
      .to(".intro-brand", { y: -26, opacity: 0, duration: 0.4, ease: "power2.out" }, 0)
      .to(".intro-spark", { scale: 2.4, opacity: 0, duration: 0.7, ease: "power2.out", stagger: 0.07 }, 0)
      .to(knot.current, { scale: 1.32, transformOrigin: "50% 50%", duration: 0.16, ease: "power2.out" }, 0)
      .to(knot.current, { scale: 0, opacity: 0, transformOrigin: "50% 50%", duration: 0.3, ease: "power2.in" }, 0.18)
      .to(bowLeft.current, { x: -240, y: -74, rotate: -44, opacity: 0, transformOrigin: "100% 50%", duration: 0.68, ease: "power3.out" }, 0.16)
      .to(bowRight.current, { x: 240, y: -74, rotate: 44, opacity: 0, transformOrigin: "0% 50%", duration: 0.68, ease: "power3.out" }, 0.16)
      .to(tailLeft.current, { x: -180, y: 120, rotate: -36, opacity: 0, duration: 0.62, ease: "power2.out" }, 0.16)
      .to(tailRight.current, { x: 180, y: 120, rotate: 36, opacity: 0, duration: 0.62, ease: "power2.out" }, 0.16)
      .to(".band-h-left", { xPercent: -102, duration: 0.78, ease: "power3.inOut" }, 0.3)
      .to(".band-h-right", { xPercent: 102, duration: 0.78, ease: "power3.inOut" }, 0.3)
      .to(".band-v-top", { yPercent: -102, duration: 0.78, ease: "power3.inOut" }, 0.3)
      .to(".band-v-bottom", { yPercent: 102, duration: 0.78, ease: "power3.inOut" }, 0.3)
      .to(".gift-left", { rotateY: -98, xPercent: -14, duration: 1.1, ease: "power3.inOut" }, 0.56)
      .to(".gift-right", { rotateY: 98, xPercent: 14, duration: 1.1, ease: "power3.inOut" }, 0.56)
      .to(".gift-sheen", { opacity: 0, duration: 0.5 }, 0.7)
      .to(overlay.current, { backgroundColor: "rgba(250,245,253,0)", duration: 0.5, ease: "power1.in" }, 0.72)
      .to(overlay.current, { opacity: 0, duration: 0.46, ease: "power1.in" }, 1.2);
  }, [opening, close]);

  if (gone) return null;
  return (
    <div
      ref={overlay}
      className="intro-gift"
      onClick={unwrap}
      role="button"
      tabIndex={0}
      aria-label="Tap to unwrap Gift Affairs"
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); unwrap(); } }}
    >
      <div className="gift-panel gift-left" />
      <div className="gift-panel gift-right" />
      <div className="gift-sheen" />
      <div className="intro-spark spark-one">&#10022;</div>
      <div className="intro-spark spark-two">&#10023;</div>
      <div className="intro-spark spark-three">&#10022;</div>
      <div className="band-h-left" />
      <div className="band-h-right" />
      <div className="band-v-top" />
      <div className="band-v-bottom" />
      <div className="intro-brand">GIFT AFFAIRS<span>BEAUTIFUL AFFAIRS OF GIFTS AND FEELINGS</span></div>
      <svg className="bow-art" viewBox="0 0 400 270" aria-hidden="true">
        <defs>
          <linearGradient id="ribbonGold" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#F3E4FB"/><stop offset=".45" stopColor="#A95FD0"/><stop offset="1" stopColor="#DCBCF0"/></linearGradient>
          <linearGradient id="ribbonDeep" x1="0" x2="1"><stop stopColor="#6D2187"/><stop offset=".5" stopColor="#C58FE2"/><stop offset="1" stopColor="#6D2187"/></linearGradient>
        </defs>
        <path ref={tailLeft} d="M190 150 C152 196 132 220 112 262 L180 230 L200 160Z" fill="url(#ribbonDeep)" stroke="#F6ECFC" strokeWidth="3"/>
        <path ref={tailRight} d="M210 150 C248 196 268 220 288 262 L220 230 L200 160Z" fill="url(#ribbonDeep)" stroke="#F6ECFC" strokeWidth="3"/>
        <path ref={bowLeft} d="M200 132 C122 36 18 58 54 132 C80 188 150 168 200 142Z" fill="url(#ribbonGold)" stroke="#F6ECFC" strokeWidth="4"/>
        <path ref={bowRight} d="M200 132 C278 36 382 58 346 132 C320 188 250 168 200 142Z" fill="url(#ribbonGold)" stroke="#F6ECFC" strokeWidth="4"/>
        <g ref={knot}>
          <ellipse cx="200" cy="140" rx="36" ry="30" fill="url(#ribbonDeep)" stroke="#F6ECFC" strokeWidth="4"/>
          <ellipse cx="200" cy="136" rx="23" ry="19" fill="url(#ribbonGold)"/>
        </g>
      </svg>
      <div className="intro-copy">
        <span className="eyebrow light">A WORLD OF THOUGHTFUL SURPRISES</span>
        <h1>Every gift<br /><i>begins</i> with a feeling.</h1>
        <p>There&apos;s something wonderful waiting inside.</p>
        <span className="tap-hint"><Gift size={15} /> TAP ANYWHERE TO UNWRAP</span>
      </div>
      <button className="skip-intro" onClick={(e) => { e.stopPropagation(); close(); }}>Skip <ArrowUpRight size={14}/></button>
    </div>
  );
}

export default function HomePage() {
  const { count: cart, add } = useCart();
  // the unwrap replays on every load of the homepage
  const [introDone, setIntroDone] = useState(false);
  const [introChecked, setIntroChecked] = useState(true);
  const finishIntro = useCallback(() => setIntroDone(true), []);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [featured, setFeatured] = useState(catalogue);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterConsent, setNewsletterConsent] = useState(false);
  const [newsletterBusy, setNewsletterBusy] = useState(false);
  useEffect(() => {
    // the bundled catalogue is the fallback — never blank the grid when the API is down
    fetch("/api/catalog")
      .then(r => r.json())
      .then(data => {
        if (data.source === "database" && Array.isArray(data.products) && data.products.length) {
          setFeatured(data.products);
        }
      })
      .catch(() => { /* keep the bundled catalogue */ });
  }, []);

  useEffect(() => {
    if (introDone) document.body.classList.add("intro-complete");
    return () => document.body.classList.remove("intro-complete");
  }, [introDone]);

  useEffect(() => {
    if (!introDone) return;
    const reveal = () => document.querySelectorAll<HTMLElement>("[data-reveal],[data-stagger]>*,.hero-content>*")
      .forEach(el => { el.style.opacity = "1"; el.style.transform = "none"; });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { reveal(); return; }
    gsap.registerPlugin(ScrollTrigger);
    const safety = window.setTimeout(reveal, 5000);
    const ctx = gsap.context(() => {
      gsap.to(".hero-content > *", { y: 0, opacity: 1, duration: 0.85, ease: "power3.out", stagger: 0.09, delay: 0.12 });
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach(el => {
        gsap.to(el, { y: 0, opacity: 1, duration: 0.85, ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true } });
      });
      gsap.utils.toArray<HTMLElement>("[data-stagger]").forEach(group => {
        gsap.to(group.children, { y: 0, opacity: 1, duration: 0.8, ease: "power3.out", stagger: 0.085,
          scrollTrigger: { trigger: group, start: "top 86%", once: true } });
      });
      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach(el => {
        gsap.fromTo(el, { yPercent: -6 }, { yPercent: 8, ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6 } });
      });
      gsap.utils.toArray<HTMLElement>(".rule-draw").forEach(el => {
        gsap.fromTo(el, { scaleX: 0 }, { scaleX: 1, duration: 1, ease: "power2.inOut", transformOrigin: "0% 50%",
          scrollTrigger: { trigger: el, start: "top 92%", once: true } });
      });
    });
    return () => { window.clearTimeout(safety); ctx.revert(); };
  }, [introDone]);

  return (
    <main>
      {introChecked && !introDone && <RibbonIntro onFinish={finishIntro} />}
      <div className="storefront">
        <StoreHeader />

        <section className="hero">
          <div className="hero-image" data-parallax />
          <div className="aura aura-hero" aria-hidden="true"><i/><i/><i/></div>
          <OrbitStars count={5} />
          <span className="ring ring-hero ring-dash" aria-hidden="true" />
          <span className="ring ring-hero-sm" aria-hidden="true" />
          <div className="hero-content">
            <span className="eyebrow">THE ART OF GIVING, REIMAGINED</span>
            <h2>Make the moment<br/><i>mean more.</i></h2>
            <p>Thoughtful little things. Unforgettable big feelings.<br/>Find a gift that says it all, beautifully.</p>
            <a href="/shop" className="button button-dark">DISCOVER THE COLLECTION <ArrowUpRight size={16}/></a>
          </div>
          <div className="hero-note"><Sparkles size={15}/> MADE TO MAKE SOMEONE&apos;S DAY</div>
        </section>

        <section className="ticker"><div>GIVE A LITTLE JOY <b>✳</b> MAKE IT PERSONAL <b>✳</b> CELEBRATE THE EVERYDAY <b>✳</b> GIVE A LITTLE JOY <b>✳</b> MAKE IT PERSONAL <b>✳</b></div></section>

        <section id="occasions" className="section occasions-section">
          <span className="blob blob-occ" aria-hidden="true" /><RibbonArc flip /><ConfettiField density={12} />
          <div className="section-heading" data-reveal><div><span className="eyebrow">A GIFT FOR EVERY CHAPTER</span><h2>What are we <i>celebrating?</i></h2></div><Link href="/occasions" className="text-link">EXPLORE ALL OCCASIONS <ArrowUpRight size={15}/></Link></div>
          <span className="rule-draw" aria-hidden="true" />
          <div className="occasion-grid" data-stagger>{occasions.map((item) => <Link className={`occasion-card ${item.tone}`} href={`/occasions/${item.slug}`} key={item.title}><img src={photo(item.image, 720)} alt={`${item.title} gifting`} /><div className="occasion-shade"/><div className="occasion-label"><span>{item.sub}</span><h3>{item.title}</h3></div><span className="round-arrow"><ArrowUpRight size={19}/></span></Link>)}</div>
        </section>

        <section id="shop" className="section product-section">
          <span className="blob blob-shop" aria-hidden="true" /><ConfettiField density={10} />
          <div className="section-heading" data-reveal><div><span className="eyebrow">THE ONES EVERYONE LOVES</span><h2>Little boxes of <i>happiness.</i></h2></div><Link href="/shop" className="text-link">SHOP ALL GIFTS <ArrowUpRight size={15}/></Link></div>
          <span className="rule-draw" aria-hidden="true" />
          <div className="product-grid" data-stagger>{featured.slice(0,4).map((p) => <ProductCard key={p.slug} product={p} listName="Home" onAdded={(n) => setNotice(`${n} added to your bag.`)} />)}</div>
        </section>

        <RibbonDivider />

        <StatsBand />

        <section className="personal-section">
          <div className="personal-image" data-parallax />
          <div className="personal-copy" data-reveal><span className="eyebrow">A LITTLE MORE YOU</span><h2>Make it theirs.<br/><i>Make it magic.</i></h2><p>Add a handwritten note, choose the wrapping, and make every detail feel like it was made just for them.</p><Link href="/shop" className="button button-light">MAKE IT PERSONAL <ArrowUpRight size={16}/></Link><span className="personal-stamp"><Gift size={22}/> WRAPPED<br/>WITH LOVE</span></div>
        </section>

        <section id="corporate" className="corporate-section">
          <div className="aura aura-corp" aria-hidden="true"><i/><i/></div>
          <div className="corporate-art" data-reveal><div className="corporate-box">GA<span>GIFT AFFAIRS</span></div><div className="corporate-orbit">GOOD THINGS<br/>COME TOGETHER</div></div>
          <div className="corporate-copy" data-reveal><span className="eyebrow">FOR TEAMS, CLIENTS & BIG MOMENTS</span><h2>Thoughtful gifting.<br/><i>At every scale.</i></h2><p>From a warm welcome to a milestone worth celebrating, create considered gifts that bring people closer. Tell us what you have in mind — we&apos;ll take it from there.</p><Link href="/corporate" className="button button-dark">LET&apos;S TALK BULK GIFTS <ArrowUpRight size={16}/></Link></div>
        </section>

        <RibbonDivider tone="pink" />

        <section className="quote-section is-live"><ParticleField /><span className="ring ring-quote ring-dash" aria-hidden="true" /><span className="ring ring-quote-sm" aria-hidden="true" /><span className="orbit-dot orbit-dot--a" aria-hidden="true" /><span className="orbit-dot orbit-dot--b" aria-hidden="true" /><span className="orbit-dot orbit-dot--c" aria-hidden="true" /><span className="quote-mark" data-reveal>“</span><p>The best gifts aren&apos;t just opened.<br/><i>They&apos;re remembered.</i></p><span className="eyebrow">GIFT AFFAIRS PROMISE</span></section>

        <ReviewsSection />

        <SiteFooter />
        {notice && <div className="toast" role="status">{notice}<button onClick={() => setNotice("")} aria-label="Dismiss"><X size={15}/></button></div>}
      </div>
    </main>
  );
}
