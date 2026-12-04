"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Gift, Heart, Plus, Star } from "lucide-react";
import StoreHeader from "@/components/StoreHeader";
import SiteFooter from "@/components/SiteFooter";
import PageHero from "@/components/PageHero";
import CountUp from "@/components/CountUp";
import Reveal, { RevealGroup } from "@/components/Reveal";
import ParticleField from "@/components/ParticleField";
import {
  Bow, RibbonDivider, KnotRule, CornerRibbon, GiftTag, Ring, ConfettiField, RibbonArc, OrbitStars
} from "@/components/Decor";
import { burstFrom } from "@/lib/confetti";
import { GIFT_WRAPS, TRUST } from "@/lib/site";
import { products, formatPrice } from "@/data/products";

const COLOURS = [
  { name: "Plum (ink)", token: "--ink", hex: "#3b0f4a", note: "Body text, dark surfaces" },
  { name: "Deep purple", token: "--violet", hex: "#5a1769", note: "Wordmark, deepest accent" },
  { name: "Purple", token: "--raspberry", hex: "#8e3cc0", note: "Primary accent, links, active states" },
  { name: "Lilac", token: "--coral", hex: "#b47bdc", note: "Secondary accent, gradients" },
  { name: "Light lilac", token: "--lilac", hex: "#c999e3", note: "Sparkles, ribbon highlights" },
  { name: "Pale lilac", token: "--lilac-pale", hex: "#ead9f5", note: "Tints, bar fills" },
  { name: "Gold", token: "--orange", hex: "#c9a15b", note: "Gift-tag string, warm accent" },
  { name: "Tag cream", token: "--champagne", hex: "#f3e7d2", note: "Warm surfaces" },
  { name: "Page", token: "--cream", hex: "#fbf6fd", note: "Page background" },
  { name: "Muted", token: "--muted", hex: "#7a6486", note: "Secondary text" }
];

const TYPE = [
  { label: "Display", css: "font:500 clamp(34px,4.6vw,58px)/1.07 'Playfair Display',serif", sample: "Make the moment mean more." },
  { label: "Section heading", css: "font:500 clamp(28px,3.6vw,44px)/1.1 'Playfair Display',serif", sample: "What are we celebrating?" },
  { label: "Card title", css: "font:500 16px 'Playfair Display',serif", sample: "The Celebration Edit" },
  { label: "Body", css: "font-size:13px;line-height:1.95", sample: "Thoughtful little things. Unforgettable big feelings." },
  { label: "Eyebrow", css: "font-size:10px;letter-spacing:.19em;font-weight:700", sample: "A GIFT FOR EVERY CHAPTER" },
  { label: "Micro", css: "font-size:9.5px;letter-spacing:.1em", sample: "Across India since 2023" }
];

export default function DesignSystemPage() {
  const [copied, setCopied] = useState("");
  const sample = products[0];

  const copy = (text: string) => {
    navigator.clipboard?.writeText(text).then(() => {
      setCopied(text);
      window.setTimeout(() => setCopied(""), 1400);
    }).catch(() => null);
  };

  return (
    <main>
      <StoreHeader />
      <PageHero
        eyebrow="THE DESIGN LIBRARY"
        title="Every token,"
        accent="every part."
        lead="The whole system in one page — colours, type, components, motifs and motion. Change a token in globals.css and everything here moves with it."
        crumbs={[{ label: "Design system" }]}
      />

      {/* ── colour ── */}
      <section className="ds-section">
        <h2>Colour</h2>
        <p className="ds-note">Click a swatch to copy its hex. All ten derive from the logo.</p>
        <RevealGroup className="ds-swatches" step={40}>
          {COLOURS.map(colour => (
            <button className="ds-swatch" key={colour.token} onClick={() => copy(colour.hex)}>
              <span style={{ background: colour.hex }} />
              <strong>{colour.name}</strong>
              <code>{colour.hex}</code>
              <small>{colour.token}</small>
              <small className="ds-swatch__note">{colour.note}</small>
              {copied === colour.hex && <em>Copied</em>}
            </button>
          ))}
        </RevealGroup>
      </section>

      {/* ── gradients ── */}
      <section className="ds-section">
        <h2>Gradients</h2>
        <div className="ds-grads">
          <div className="ds-grad ds-grad--hero"><span>Hero</span></div>
          <div className="ds-grad ds-grad--vivid"><span>Vivid header</span></div>
          <div className="ds-grad ds-grad--ribbon"><span>Ribbon satin</span></div>
          <div className="ds-grad ds-grad--dark"><span>Reviews / dark</span></div>
        </div>
      </section>

      {/* ── type ── */}
      <section className="ds-section">
        <h2>Type</h2>
        <p className="ds-note">Playfair Display for anything that carries feeling; DM Sans for everything functional.</p>
        <div className="ds-type">
          {TYPE.map(row => (
            <div key={row.label}>
              <span className="ds-type__label">{row.label}</span>
              <p className={`ds-type__sample ds-type__${row.label.replace(/\s/g, "").toLowerCase()}`}>{row.sample}</p>
              <code>{row.css}</code>
            </div>
          ))}
        </div>
      </section>

      <RibbonDivider />

      {/* ── buttons & controls ── */}
      <section className="ds-section">
        <h2>Buttons &amp; controls</h2>
        <div className="ds-row">
          <button className="button button-dark">PRIMARY <ArrowUpRight size={15} /></button>
          <button className="button button-light">SECONDARY <ArrowUpRight size={15} /></button>
          <button className="button button-dark" disabled>DISABLED</button>
          <a className="text-link" href="#top">TEXT LINK <ArrowUpRight size={14} /></a>
          <button className="chip">Chip</button>
          <button className="chip chip--on">Chip selected</button>
          <span className="pill">PILL</span>
          <span className="pill pill--muted">MUTED</span>
          <span className="pill pill--out">SOLD OUT</span>
        </div>
        <div className="ds-row">
          <button className="button button-dark" onClick={e => burstFrom(e.currentTarget, { count: 60 })}>
            <Gift size={15} /> FIRE CONFETTI
          </button>
          <span className="rating"><span className="stars"><Star size={12} fill="currentColor" strokeWidth={0} /></span><b>4.9</b> (20)</span>
          <span className="round-arrow"><ArrowUpRight size={15} /></span>
          <button className="wishlist" style={{ position: "static" }}><Heart size={15} /></button>
        </div>
      </section>

      {/* ── form ── */}
      <section className="ds-section">
        <h2>Form fields</h2>
        <div className="ds-form">
          <label className="field"><span>Label <em>optional</em></span><input placeholder="Placeholder text" /></label>
          <label className="field"><span>With error</span><input defaultValue="bad@" aria-invalid /><small className="field-error">Please enter a valid email address</small></label>
          <label className="field"><span>Textarea</span><textarea placeholder="Write a little something…" /></label>
          <label className="switch-row"><input type="checkbox" defaultChecked /><span>Checkbox row <em>recommended</em></span></label>
        </div>
      </section>

      {/* ── gift wrap ── */}
      <section className="ds-section">
        <h2>Gift wrap options</h2>
        <div className="wrap-grid ds-wraps">
          {GIFT_WRAPS.map((wrap, i) => (
            <div className={`wrap-chip ${i === 1 ? "is-on" : ""}`} key={wrap.id}>
              <span className="wrap-swatch" style={{ background: wrap.swatch }} />
              <span className="wrap-copy"><b>{wrap.label}</b><small>{wrap.note}</small></span>
              <span className="wrap-price">{wrap.price ? `+${formatPrice(wrap.price)}` : "Free"}</span>
            </div>
          ))}
        </div>
      </section>

      <RibbonDivider tone="pink" />

      {/* ── motifs ── */}
      <section className="ds-section">
        <h2>Motifs &amp; shapes</h2>
        <div className="ds-motifs">
          <div className="ds-motif"><Bow size={120} /><span>Bow</span></div>
          <div className="ds-motif"><KnotRule /><span>Knot rule</span></div>
          <div className="ds-motif"><GiftTag>GIFT TAG</GiftTag><GiftTag tone="pink">LILAC TAG</GiftTag><span>Gift tags</span></div>
          <div className="ds-motif ds-motif--box"><CornerRibbon>BESTSELLER</CornerRibbon><span>Corner ribbon</span></div>
          <div className="ds-motif ds-motif--box"><Ring size={110} /><span>Dashed ring</span></div>
          <div className="ds-motif ds-motif--box"><ConfettiField density={14} /><span>Confetti field</span></div>
          <div className="ds-motif ds-motif--box"><RibbonArc /><span>Ribbon arc</span></div>
          <div className="ds-motif ds-motif--box ds-motif--dark"><OrbitStars count={4} scale={0.18} /><span>Orbiting stars</span></div>
        </div>
      </section>

      {/* ── live scene ── */}
      <section className="ds-section">
        <h2>Live particle scene</h2>
        <p className="ds-note">Canvas-rendered. Pauses whenever it scrolls out of view or the tab is hidden.</p>
        <div className="ds-particles"><ParticleField stars={26} motes={18} /></div>
      </section>

      {/* ── motion ── */}
      <section className="ds-section">
        <h2>Motion</h2>
        <div className="ds-motion">
          <div><strong><CountUp value={5000} suffix="+" /></strong><span>Count-up on view</span></div>
          <div><strong><CountUp value={4.9} decimals={1} /></strong><span>Decimal count-up</span></div>
          <Reveal className="ds-motion__reveal"><strong>Reveal</strong><span>Fades and rises in</span></Reveal>
          <div><strong>430ms</strong><span>Nav progress bar</span></div>
          <div><strong>64s</strong><span>Review marquee loop</span></div>
          <div><strong>reduce</strong><span>Every effect has a reduced-motion path</span></div>
        </div>
      </section>

      {/* ── cards ── */}
      <section className="ds-section">
        <h2>Cards</h2>
        <div className="ds-cards">
          <article className="product-card" style={{ maxWidth: 260 }}>
            <div className="product-image-wrap">
              <div style={{ width: "100%", height: "100%", background: "linear-gradient(140deg,#ead9f5,#c999e3)" }} />
              <CornerRibbon>BESTSELLER</CornerRibbon>
              <button className="quick-add"><Plus size={14} /> ADD TO BAG</button>
            </div>
            <div className="product-body">
              <div className="product-meta"><h3>{sample.name}</h3><p className="price">{formatPrice(sample.price)}</p></div>
              <span className="product-sub">{sample.category}</span>
            </div>
          </article>

          <div className="step-card" style={{ maxWidth: 260 }}>
            <span className="step-num">01</span>
            <Gift size={20} />
            <h3>Step card</h3>
            <p>Used on the corporate and about pages for ordered explanations.</p>
          </div>

          <div className="contact-card" style={{ maxWidth: 260 }}>
            <Gift size={18} />
            <strong>Contact card</strong>
            <span>One channel, one line of detail.</span>
            <b>+91 82795 74755</b>
          </div>

          <div className="notice" style={{ maxWidth: 300 }}>
            <Check size={14} />
            <span>Notice block — used for honest caveats and confirmations.</span>
          </div>
        </div>
      </section>

      <Reveal as="section" className="trust-row">
        {TRUST.map(t => <div key={t.title}><strong>{t.title.toUpperCase()}</strong><span>{t.note}</span></div>)}
      </Reveal>

      <SiteFooter />
    </main>
  );
}
