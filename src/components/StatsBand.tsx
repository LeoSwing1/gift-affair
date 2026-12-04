"use client";

import CountUp from "@/components/CountUp";
import { RevealGroup } from "@/components/Reveal";
import { ConfettiField, RibbonArc, OrbitStars } from "@/components/Decor";
import { STATS } from "@/lib/site";

/**
 * The proof band: four numbers that count up as they scroll into view.
 * Figures live in STATS (src/lib/site.ts) — replace them with the
 * client's real data before launch.
 */
export default function StatsBand({ tone = "ink" }: { tone?: "ink" | "cream" }) {
  return (
    <section className={`stats-band stats-band--${tone}`}>
      <RibbonArc />
      <ConfettiField density={16} />
      <OrbitStars count={4} scale={0.55} />
      <RevealGroup className="stats-grid" step={90}>
        {STATS.map(stat => (
          <div className="stat" key={stat.label}>
            <strong>
              <CountUp
                value={stat.value}
                decimals={"decimals" in stat ? stat.decimals : 0}
                suffix={"suffix" in stat ? stat.suffix : ""}
              />
            </strong>
            <span className="stat__label">{stat.label}</span>
            <small>{stat.note}</small>
          </div>
        ))}
      </RevealGroup>
    </section>
  );
}
