"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Counts from 0 to `value` once the element scrolls into view.
 * Shows the final number straight away for reduced-motion users and
 * when IntersectionObserver is unavailable, so the figure is never hidden.
 */
export default function CountUp({
  value,
  decimals = 0,
  duration = 1600,
  prefix = "",
  suffix = "",
  separator = true
}: {
  value: number;
  decimals?: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  separator?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(0);
  const started = useRef(false);

  const format = (n: number) => {
    const fixed = n.toFixed(decimals);
    if (!separator) return fixed;
    const [whole, fraction] = fixed.split(".");
    const grouped = Number(whole).toLocaleString("en-IN");
    return fraction ? `${grouped}.${fraction}` : grouped;
  };

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const finish = () => { started.current = true; setShown(value); };

    if (
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) { finish(); return; }

    let frame = 0;
    const run = () => {
      const start = performance.now();
      const tick = (now: number) => {
        const progress = Math.min(1, (now - start) / duration);
        // ease-out cubic: fast first, settles on the number
        const eased = 1 - Math.pow(1 - progress, 3);
        setShown(value * eased);
        if (progress < 1) frame = requestAnimationFrame(tick);
        else setShown(value);
      };
      frame = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (entry.isIntersecting && !started.current) {
            started.current = true;
            run();
            io.disconnect();
          }
        }
      },
      { threshold: 0.35 }
    );
    io.observe(node);

    return () => { io.disconnect(); cancelAnimationFrame(frame); };
  }, [value, duration]);

  return (
    <span ref={ref} className="countup">
      {prefix}{format(shown)}{suffix}
    </span>
  );
}
