"use client";

import { useMemo, useState, useEffect, useRef, type CSSProperties } from "react";
import { Star } from "lucide-react";
import CountUp from "@/components/CountUp";
import Reveal from "@/components/Reveal";
import { GiftTag, ConfettiField } from "@/components/Decor";
import { REVIEWS, averageRating, ratingBreakdown, type Review } from "@/data/reviews";
import { REVIEW_SUMMARY, STATS } from "@/lib/site";

function Stars({ rating, size = 12 }: { rating: number; size?: number }) {
  return (
    <span className="stars" aria-label={`${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map(i => (
        <Star key={i} size={size} fill={i <= Math.round(rating) ? "currentColor" : "none"} strokeWidth={i <= Math.round(rating) ? 0 : 1.5} />
      ))}
    </span>
  );
}

const initials = (name: string) =>
  name.split(" ").map(part => part[0]).join("").slice(0, 2).toUpperCase();

type Tile =
  | { kind: "review"; review: Review }
  | { kind: "stat"; value: number; decimals?: number; suffix?: string; label: string; note: string };

/** Review cards with a stat card dropped in every fourth slot. */
function buildTiles(reviews: Review[]): Tile[] {
  const tiles: Tile[] = [];
  let statIndex = 0;
  reviews.forEach((review, i) => {
    tiles.push({ kind: "review", review });
    if ((i + 1) % 3 === 0 && statIndex < STATS.length) {
      const stat = STATS[statIndex++];
      tiles.push({
        kind: "stat",
        value: stat.value,
        decimals: "decimals" in stat ? stat.decimals : 0,
        suffix: "suffix" in stat ? stat.suffix : "",
        label: stat.label,
        note: stat.note
      });
    }
  });
  return tiles;
}

function Row({ tiles, reverse, speed }: { tiles: Tile[]; reverse?: boolean; speed: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!ref.current || typeof IntersectionObserver === "undefined") { setVisible(true); return; }
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className={`rev-row ${visible ? "is-visible" : ""}`}>
      <div
        className={`rev-track ${reverse ? "is-reverse" : ""}`}
        style={{ "--review-speed": `${speed}s` } as CSSProperties}
      >
        {/* Two identical sets create a seamless loop. */}
        {[0, 1].map(copy => (
          tiles.map((tile, i) => (
            tile.kind === "review" ? (
              <article className="rev-card" key={`${copy}-${tile.review.id}`} aria-hidden={copy === 1}>
                <Stars rating={tile.review.rating} />
                <p>{tile.review.body}</p>
                <footer>
                  <span className="rev-avatar">{initials(tile.review.name)}</span>
                  <span className="rev-who">
                    <strong>{tile.review.name}</strong>
                    <small>{tile.review.occasion} · {tile.review.city}</small>
                    {tile.review.verified && <em>✓ Verified buyer</em>}
                  </span>
                </footer>
              </article>
            ) : (
              <article className="rev-stat" key={`${copy}-stat-${i}`} aria-hidden={copy === 1}>
                <strong>
                  {copy === 0
                    ? <CountUp value={tile.value} decimals={tile.decimals} suffix={tile.suffix} />
                    : `${tile.value.toFixed(tile.decimals ?? 0)}${tile.suffix ?? ""}`}
                </strong>
                <span>{tile.label}</span>
                <small>{tile.note}</small>
              </article>
            )
          ))
        ))}
      </div>
    </div>
  );
}

export default function ReviewsSection({
  reviews = REVIEWS,
  heading = REVIEW_SUMMARY.headline,
  sub = REVIEW_SUMMARY.sub,
  compact = false
}: {
  reviews?: Review[];
  heading?: string;
  sub?: string;
  compact?: boolean;
}) {
  const [paused, setPaused] = useState(false);
  const average = useMemo(() => averageRating(), []);
  const breakdown = useMemo(() => ratingBreakdown(), []);
  const tiles = useMemo(() => buildTiles(reviews), [reviews]);

  const half = Math.ceil(tiles.length / 2);
  const rowOne = tiles.slice(0, half);
  const rowTwo = tiles.slice(half);

  return (
    <section className="reviews-section">
      <ConfettiField density={16} />
      <span className="rev-glow rev-glow--a" aria-hidden="true" />
      <span className="rev-glow rev-glow--b" aria-hidden="true" />

      <Reveal className="reviews-head">
        <GiftTag>REAL WORDS, REAL PARCELS</GiftTag>
        <h2>
          {heading.includes(",")
            ? <>{heading.split(",")[0]},<br /><i>{heading.split(",").slice(1).join(",").trim()}</i></>
            : heading}
        </h2>
        <p>{sub}</p>
      </Reveal>

      <Reveal className="rating-summary" delay={60}>
        <div className="rating-score">
          <strong><CountUp value={average} decimals={1} duration={1400} /></strong>
          <Stars rating={average} size={16} />
          <small>out of 5 · <CountUp value={reviews.length} duration={1200} /> reviews</small>
        </div>
        <div className="rating-bars">
          {breakdown.map(row => (
            <div className="rating-bar" key={row.star}>
              <span>{row.star}<Star size={9} fill="currentColor" strokeWidth={0} /></span>
              <i><b style={{ width: `${row.percent}%` }} /></i>
              <small>{row.count}</small>
            </div>
          ))}
        </div>
      </Reveal>

      <div className={`rev-marquee ${paused ? "is-paused" : ""}`}>
        <Row tiles={rowOne} speed={compact ? 46 : 64} />
        {!compact && rowTwo.length > 0 && <Row tiles={rowTwo} reverse speed={74} />}
      </div>

      <p className="rev-hint"><button type="button" className="rev-pause" onClick={() => setPaused(p => !p)}>{paused ? "Resume reviews" : "Pause reviews"}</button> · {reviews.length} reviews in all</p>
    </section>
  );
}
