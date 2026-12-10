import React from "react";
/**
 * Shared decorative motifs — ribbons, knots, bows and abstract shapes.
 * All are presentational and aria-hidden; none accept user input.
 */

export function Bow({ size = 160, className = "" }: { size?: number; className?: string }) {
  return (
    <svg className={`motif-bow ${className}`.trim()} width={size} height={size * 0.675}
         viewBox="0 0 400 270" aria-hidden="true">
      <defs>
        <linearGradient id="mb-gold" x1="0" x2="1" y1="0" y2="1">
          <stop stopColor="#F3E4FB" /><stop offset=".45" stopColor="#A95FD0" /><stop offset="1" stopColor="#DCBCF0" />
        </linearGradient>
        <linearGradient id="mb-deep" x1="0" x2="1">
          <stop stopColor="#6D2187" /><stop offset=".5" stopColor="#C58FE2" /><stop offset="1" stopColor="#6D2187" />
        </linearGradient>
      </defs>
      <path d="M190 150 C152 196 132 220 112 262 L180 230 L200 160Z" fill="url(#mb-deep)" stroke="#F6ECFC" strokeWidth="3" />
      <path d="M210 150 C248 196 268 220 288 262 L220 230 L200 160Z" fill="url(#mb-deep)" stroke="#F6ECFC" strokeWidth="3" />
      <path d="M200 132 C122 36 18 58 54 132 C80 188 150 168 200 142Z" fill="url(#mb-gold)" stroke="#F6ECFC" strokeWidth="4" />
      <path d="M200 132 C278 36 382 58 346 132 C320 188 250 168 200 142Z" fill="url(#mb-gold)" stroke="#F6ECFC" strokeWidth="4" />
      <ellipse cx="200" cy="140" rx="36" ry="30" fill="url(#mb-deep)" stroke="#F6ECFC" strokeWidth="4" />
      <ellipse cx="200" cy="136" rx="23" ry="19" fill="url(#mb-gold)" />
    </svg>
  );
}

/** A full-width ribbon band with a knot in the middle. Sits between sections. */
export function RibbonDivider({ label, tone = "gold" }: { label?: string; tone?: "gold" | "pink" }) {
  return (
    <div className={`ribbon-divider tone-${tone}`} aria-hidden={label ? undefined : "true"}>
      <span className="ribbon-divider__band" />
      <span className="ribbon-divider__knot">
        <svg viewBox="0 0 120 120" width="52" height="52" aria-hidden="true">
          <defs>
            <linearGradient id="rd-g" x1="0" x2="1" y1="0" y2="1">
              <stop stopColor="#F3E4FB" /><stop offset=".5" stopColor="#A95FD0" /><stop offset="1" stopColor="#DCBCF0" />
            </linearGradient>
          </defs>
          <path d="M60 60 C32 26 6 36 20 60 C30 78 48 70 60 64 C72 70 90 78 100 60 C114 36 88 26 60 60Z"
                fill="url(#rd-g)" stroke="#F6ECFC" strokeWidth="3" />
          <ellipse cx="60" cy="62" rx="14" ry="12" fill="#6D2187" stroke="#F6ECFC" strokeWidth="3" />
        </svg>
      </span>
      {label && <span className="ribbon-divider__label">{label}</span>}
    </div>
  );
}

/** A thin knotted rule — quieter than the full divider. */
export function KnotRule({ className = "" }: { className?: string }) {
  return (
    <svg className={`knot-rule ${className}`.trim()} viewBox="0 0 240 24" aria-hidden="true">
      <path d="M0 12 H92" stroke="currentColor" strokeWidth="1.5" opacity=".4" />
      <path d="M148 12 H240" stroke="currentColor" strokeWidth="1.5" opacity=".4" />
      <path d="M120 12 C104 2 92 6 98 12 C104 19 113 15 120 12 C127 15 136 19 142 12 C148 6 136 2 120 12Z"
            fill="currentColor" opacity=".85" />
      <circle cx="120" cy="12" r="4" fill="currentColor" />
    </svg>
  );
}

/** Diagonal ribbon across a card corner — used for badges. */
export function CornerRibbon({ children }: { children: React.ReactNode }) {
  return <span className="corner-ribbon">{children}</span>;
}

/** Soft drifting colour fields behind a section. */
export function Aura({ variant = "hero" }: { variant?: "hero" | "corp" | "news" | "soft" }) {
  return (
    <div className={`aura aura-${variant}`} aria-hidden="true">
      <i /><i /><i />
    </div>
  );
}

export function Sparkles({ count = 3 }: { count?: number }) {
  const marks = ["✦", "✧", "✦", "✧"];
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <span key={i} className={`intro-spark spark-${["one", "two", "three", "four"][i] ?? "one"}`} aria-hidden="true">
          {marks[i % marks.length]}
        </span>
      ))}
    </>
  );
}

/** Dashed rotating ring used as an abstract shape. */
export function Ring({ size = 260, className = "", dashed = true }: { size?: number; className?: string; dashed?: boolean }) {
  return (
    <span
      className={`ring ${dashed ? "ring-dash" : ""} ${className}`.trim()}
      style={{ width: size, height: size }}
      aria-hidden="true"
    />
  );
}

/** A scattered field of confetti dots and ribbon ticks — cheap, no filters. */
export function ConfettiField({ density = 18 }: { density?: number }) {
  const marks = Array.from({ length: density }, (_, i) => {
    const seed = (i * 97) % 100;
    const seed2 = (i * 53) % 100;
    const kind = i % 3;
    /* Every bit falls its own distance, at its own speed, tumbling its own
       way. The rotation goes in a CSS variable rather than an inline
       transform, because the keyframes own `transform` and would otherwise
       wipe it — which is what made every piece rock in unison on the spot. */
    return (
      <span
        key={i}
        className={`cf-bit cf-bit--${kind}`}
        style={{
          left: `${seed}%`,
          top: `${seed2 - 18}%`,
          "--spin": `${(i * 37) % 180}deg`,
          "--fall": `${240 + ((i * 71) % 340)}px`,
          "--drift": `${((i * 43) % 90) - 38}px`,
          "--tumble": `${((i % 2) ? 1 : -1) * (320 + ((i * 59) % 520))}deg`,
          "--dur": `${13 + ((i * 29) % 11)}s`,
          animationDelay: `${-((i * 31) % 17)}s`
        } as React.CSSProperties}
      />
    );
  });
  return <div className="confetti-field" aria-hidden="true">{marks}</div>;
}

/** A long sweeping ribbon curve used as a section backdrop. */
export function RibbonArc({ flip = false }: { flip?: boolean }) {
  return (
    <svg className={`ribbon-arc ${flip ? "is-flipped" : ""}`} viewBox="0 0 1200 220" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="ra-g" x1="0" x2="1">
          <stop stopColor="#8e3cc0" stopOpacity=".0" />
          <stop offset=".35" stopColor="#c9a15b" stopOpacity=".5" />
          <stop offset=".7" stopColor="#a95fd0" stopOpacity=".5" />
          <stop offset="1" stopColor="#5a1769" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M0 150 C220 40 420 200 620 110 C820 20 1000 170 1200 70" fill="none" stroke="url(#ra-g)" strokeWidth="26" strokeLinecap="round" />
      <path d="M0 176 C220 66 420 226 620 136 C820 46 1000 196 1200 96" fill="none" stroke="url(#ra-g)" strokeWidth="7" strokeLinecap="round" opacity=".6" />
    </svg>
  );
}

/** A hanging gift tag with a punched hole and a string. */
export function GiftTag({ children, tone = "gold" }: { children: React.ReactNode; tone?: "gold" | "pink" }) {
  return (
    <span className={`gift-tag gift-tag--${tone}`}>
      <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true">
        <circle cx="12" cy="12" r="5" fill="none" stroke="currentColor" strokeWidth="2.5" />
      </svg>
      {children}
    </span>
  );
}

/** Soft scalloped edge that sits on top of a section. */
export function Scallop({ tone = "cream" }: { tone?: "cream" | "ink" }) {
  return (
    <svg className={`scallop scallop--${tone}`} viewBox="0 0 1200 40" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 40 V18 Q50 0 100 18 T200 18 T300 18 T400 18 T500 18 T600 18 T700 18 T800 18 T900 18 T1000 18 T1100 18 T1200 18 V40 Z" fill="currentColor" />
    </svg>
  );
}

/** Sparkles revolving on their own orbits — CSS transforms only. */
export function OrbitStars({ count = 5, scale = 1 }: { count?: number; scale?: number }) {
  return (
    <div className="orbit-stars" style={{ "--orbit-scale": scale } as React.CSSProperties} aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <span key={i} className={`orbit-star orbit-star--${i % 5}`}>
          <i>{i % 2 ? "✦" : "✧"}</i>
        </span>
      ))}
    </div>
  );
}
