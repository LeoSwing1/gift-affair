"use client";

import LiveHomepageBlocks from "@/components/LiveHomepageBlocks";
import CommerceCampaign from "@/components/CommerceCampaign";
import { rankGifts } from "@/lib/gift-ranking";
import { SeasonalParticles } from "@/components/SeasonalDecor";
import { themes } from "@/lib/themes";
import { publicFeed, usePublicFeed } from "@/lib/public-feed";
import { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, Gift, Menu, Search, ShoppingBag, Sparkles, X } from "lucide-react";
import Link from "next/link";
import StoreHeader from "@/components/StoreHeader";
import SiteFooter from "@/components/SiteFooter";
import ProductCard from "@/components/ProductCard";
import { RibbonDivider, RibbonArc, ConfettiField, OrbitStars } from "@/components/Decor";
import StatsBand from "@/components/StatsBand";
import ReviewsSection from "@/components/ReviewsSection";
import { products as catalogue, formatPrice, imageUrl } from "@/data/products";
import { useCart } from "@/context/CartContext";

const occasions = [
  { title: "Birthday", slug: "birthday", sub: "Make their day", image: "photo-1513201099705-a9746e1e201f", tone: "pink" },
  { title: "Wedding", slug: "wedding", sub: "For the forever", image: "photo-1519741497674-611481863552", tone: "peach" },
  { title: "Festivals", slug: "festivals", sub: "Celebrate together", image: "photo-1607344645866-009c320b63e0", tone: "violet" },
  { title: "Thank You", slug: "thank-you", sub: "A little gratitude", image: "photo-1513475382585-d06e58bcb0e0", tone: "gold" },
];

function photo(id: string, width = 900) {
  return `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;
}

export default function HomePage() {
  const { count: cart, add } = useCart();
  // the brand loader now covers the entry moment, site-wide


  const [mobileOpen, setMobileOpen] = useState(false);
  const theme = usePublicFeed<{active:string}>("/api/theme");
  const season = theme?.active ?? "";
  const [budget,setBudget]=useState(100000);
  const [occasion,setOccasion]=useState("");

  const [featured, setFeatured] = useState<typeof catalogue>([]);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterConsent, setNewsletterConsent] = useState(false);
  const [newsletterBusy, setNewsletterBusy] = useState(false);
  useEffect(() => {
    /* Live catalogue first; the bundled demo products stand in only during
       development, so a fresh checkout has something to show before any
       migration has run. Production shows an empty shelf rather than
       placeholder stock. */
    publicFeed<{source:string;products:typeof catalogue}>("/api/catalog", 5000)
      .then(data => {
        if (data.source === "database" && Array.isArray(data.products) && data.products.length) {
          setFeatured(data.products);
        } else if (process.env.NODE_ENV !== "production") {
          setFeatured(catalogue);
        }
      })
      .catch(() => { setFeatured(process.env.NODE_ENV !== "production" ? catalogue : []); });
  }, []);

  return (
    <main>
      <div className="storefront">
        <StoreHeader />

        <section className="hero">
          <div className="hero-image" data-parallax />
          <SeasonalParticles />
          <div className="aura aura-hero" aria-hidden="true"><i/><i/><i/></div>
          <OrbitStars count={5} />
          <span className="ring ring-hero ring-dash" aria-hidden="true" />
          <span className="ring ring-hero-sm" aria-hidden="true" />
          <div className="hero-content">
            <span className="eyebrow">THE ART OF GIVING, REIMAGINED</span>
            <h2 className="seasonal-default-headline">Make the moment<br/><i>mean more.</i></h2>{themes.filter(t=>t.id!=="signature").map(t=><h2 key={t.id} className="seasonal-headline" data-season={t.id}>{t.headline}</h2>)}
            <p>Thoughtful little things. Unforgettable big feelings.<br/>Find a gift that says it all, beautifully.</p>
            <Link href="/shop" className="button button-dark">DISCOVER THE COLLECTION <ArrowUpRight size={16}/></Link>
          </div>
          <div className="hero-note"><Sparkles size={15}/> MADE TO MAKE SOMEONE&apos;S DAY</div>
        </section>

        <CommerceCampaign /><LiveHomepageBlocks />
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
          <div style={{display:"flex",gap:12,flexWrap:"wrap",marginBottom:20}}><label>Occasion <select value={occasion} onChange={e=>setOccasion(e.target.value)}><option value="">Seasonal picks</option>{["birthday","wedding","christmas","diwali","holi","valentine","thank-you"].map(o=><option key={o}>{o}</option>)}</select></label><label>Budget <select value={budget} onChange={e=>setBudget(Number(e.target.value))}>{[500,1000,2000,5000,100000].map(b=><option key={b} value={b}>{b===100000?"Any budget":`₹${b}`}</option>)}</select></label></div><div className="product-grid">{rankGifts(featured.map(p=>({...p,stock:Number((p as any).stock??0)})),occasion||season,budget).slice(0,4).map((p) => <ProductCard key={p.slug} product={p} listName="Home" />)}</div>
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

        <section className="quote-section is-live"><span className="ring ring-quote ring-dash" aria-hidden="true" /><span className="ring ring-quote-sm" aria-hidden="true" /><span className="orbit-dot orbit-dot--a" aria-hidden="true" /><span className="orbit-dot orbit-dot--b" aria-hidden="true" /><span className="orbit-dot orbit-dot--c" aria-hidden="true" /><span className="quote-mark" data-reveal>“</span><p>The best gifts aren&apos;t just opened.<br/><i>They&apos;re remembered.</i></p><span className="eyebrow">GIFT AFFAIRS PROMISE</span></section>

        <ReviewsSection />

        <SiteFooter />
      </div>
    </main>
  );
}
