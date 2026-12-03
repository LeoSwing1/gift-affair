import Link from "next/link";
import { Aura, Sparkles, Ring } from "@/components/Decor";

/**
 * Shared page header: eyebrow, title with an italic accent, lead line,
 * breadcrumb and the decorative layer. Every inner page opens with this
 * so the site reads as one piece.
 */
export default function PageHero({
  eyebrow,
  title,
  accent,
  lead,
  crumbs = [],
  tone = "soft",
  children
}: {
  eyebrow: string;
  title: string;
  accent?: string;
  lead?: string;
  crumbs?: { label: string; href?: string }[];
  tone?: "soft" | "vivid";
  children?: React.ReactNode;
}) {
  return (
    <header className={`page-hero page-hero--${tone}`}>
      <Aura variant={tone === "vivid" ? "hero" : "soft"} />
      <Ring size={300} className="page-hero__ring" />
      <Sparkles count={2} />
      <div className="page-hero__inner">
        {crumbs.length > 0 && (
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            {crumbs.map(c => (
              <span key={c.label}>
                <i aria-hidden="true">/</i>
                {c.href ? <Link href={c.href}>{c.label}</Link> : <b>{c.label}</b>}
              </span>
            ))}
          </nav>
        )}
        <span className="eyebrow">{eyebrow}</span>
        <h1>
          {title}
          {accent && <> <i>{accent}</i></>}
        </h1>
        {lead && <p className="page-hero__lead">{lead}</p>}
        {children}
      </div>
    </header>
  );
}
