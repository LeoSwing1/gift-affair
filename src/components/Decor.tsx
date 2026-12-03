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
          <stop stopColor="#FFF6CF" /><stop offset=".45" stopColor="#FFB400" /><stop offset="1" stopColor="#FFE985" />
        </linearGradient>
        <linearGradient id="mb-deep" x1="0" x2="1">
          <stop stopColor="#E07C00" /><stop offset=".5" stopColor="#FFD75E" /><stop offset="1" stopColor="#E07C00" />
        </linearGradient>
      </defs>
      <path d="M190 150 C152 196 132 220 112 262 L180 230 L200 160Z" fill="url(#mb-deep)" stroke="#FFF6D2" strokeWidth="3" />
      <path d="M210 150 C248 196 268 220 288 262 L220 230 L200 160Z" fill="url(#mb-deep)" stroke="#FFF6D2" strokeWidth="3" />
      <path d="M200 132 C122 36 18 58 54 132 C80 188 150 168 200 142Z" fill="url(#mb-gold)" stroke="#FFF6D2" strokeWidth="4" />
      <path d="M200 132 C278 36 382 58 346 132 C320 188 250 168 200 142Z" fill="url(#mb-gold)" stroke="#FFF6D2" strokeWidth="4" />
      <ellipse cx="200" cy="140" rx="36" ry="30" fill="url(#mb-deep)" stroke="#FFF6D2" strokeWidth="4" />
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
              <stop stopColor="#FFF6CF" /><stop offset=".5" stopColor="#FFB400" /><stop offset="1" stopColor="#FFE985" />
            </linearGradient>
          </defs>
          <path d="M60 60 C32 26 6 36 20 60 C30 78 48 70 60 64 C72 70 90 78 100 60 C114 36 88 26 60 60Z"
                fill="url(#rd-g)" stroke="#FFF6D2" strokeWidth="3" />
          <ellipse cx="60" cy="62" rx="14" ry="12" fill="#E07C00" stroke="#FFF6D2" strokeWidth="3" />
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
