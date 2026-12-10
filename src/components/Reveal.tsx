"use client";

import { useEffect, useRef, useState, type ElementType, type ReactNode } from "react";

/**
 * Lightweight scroll reveal. IntersectionObserver only — no animation library,
 * so it is safe to use on every page. Falls open immediately when the user
 * prefers reduced motion or the API is missing.
 */
export default function Reveal({
  children,
  as: Tag = "div",
  delay = 0,
  y = 28,
  className = "",
  once = true,
  ...rest
}: {
  children: ReactNode;
  as?: ElementType;
  delay?: number;
  y?: number;
  className?: string;
  once?: boolean;
} & Record<string, unknown>) {
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShown(true);
            if (once) io.disconnect();
          } else if (!once) {
            setShown(false);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    io.observe(node);
    return () => io.disconnect();
  }, [once]);

  return (
    <Tag
      ref={ref}
      className={`reveal ${shown ? "reveal-in" : ""} ${className}`.trim()}
      style={{ transitionDelay: `${Math.min(delay, 100)}ms`, "--reveal-y": `${Math.min(y, 10)}px` } as React.CSSProperties}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/** Staggers its direct children. Useful for grids and lists. */
export function RevealGroup({
  children,
  className = "",
  step = 70,
  ...rest
}: { children: ReactNode; className?: string; step?: number } & Record<string, unknown>) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) { setShown(true); io.disconnect(); } }),
      { rootMargin: "0px 0px -6% 0px", threshold: 0.05 }
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal-group ${shown ? "reveal-in" : ""} ${className}`.trim()}
      style={{ "--reveal-step": `${Math.min(step, 25)}ms` } as React.CSSProperties}
      {...rest}
    >
      {children}
    </div>
  );
}
