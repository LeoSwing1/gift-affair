"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/**
 * A ribbon wipe between pages: two gold bands sweep in from the edges and
 * part again, echoing the unwrap on the home page. Skipped entirely for
 * users who prefer reduced motion.
 */
export default function RouteTransition() {
  const pathname = usePathname();
  const first = useRef(true);
  const [state, setState] = useState<"idle" | "run">("idle");

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    setState("run");
    const done = window.setTimeout(() => setState("idle"), 760);
    return () => window.clearTimeout(done);
  }, [pathname]);

  if (state === "idle") return null;
  return (
    <div className="route-wipe" aria-hidden="true">
      <span className="route-wipe__band route-wipe__band--top" />
      <span className="route-wipe__band route-wipe__band--bottom" />
      <span className="route-wipe__knot">
        <svg viewBox="0 0 120 120" width="46" height="46">
          <defs>
            <linearGradient id="rw-g" x1="0" x2="1" y1="0" y2="1">
              <stop stopColor="#FFF6CF" /><stop offset=".5" stopColor="#FFB400" /><stop offset="1" stopColor="#FFE985" />
            </linearGradient>
          </defs>
          <path d="M60 60 C32 26 6 36 20 60 C30 78 48 70 60 64 C72 70 90 78 100 60 C114 36 88 26 60 60Z"
                fill="url(#rw-g)" stroke="#FFF6D2" strokeWidth="3" />
          <ellipse cx="60" cy="62" rx="14" ry="12" fill="#E07C00" stroke="#FFF6D2" strokeWidth="3" />
        </svg>
      </span>
    </div>
  );
}
