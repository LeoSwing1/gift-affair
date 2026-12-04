"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/**
 * The in-site page change loader: the logo fades in, holds, fades out.
 *
 * It starts on the click rather than on the route commit. Starting it on the
 * commit meant the fade landed after the new page had already painted, which
 * read as a stutter instead of a loader. Running it from the click also
 * swallows an impatient second click, which is what used to make navigation
 * feel like it had been ignored.
 *
 * Anything marked data-full-reload (the logo) is skipped, because that does a
 * real page load and gets the ribbon instead.
 */
export default function PageFade({ duration = 1000 }: { duration?: number }) {
  const pathname = usePathname();
  const [phase, setPhase] = useState<"idle" | "in" | "out">("idle");
  const timers = useRef<number[]>([]);

  const clear = () => { timers.current.forEach(window.clearTimeout); timers.current = []; };

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const play = () => {
      clear();
      setPhase("in");
      timers.current.push(window.setTimeout(() => setPhase("out"), Math.max(260, duration - 320)));
      timers.current.push(window.setTimeout(() => setPhase("idle"), duration + 80));
    };

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as HTMLElement | null)?.closest?.("a");
      if (!link) return;
      if (link.hasAttribute("data-full-reload") || link.hasAttribute("download")) return;
      if (link.target === "_blank") return;
      const href = link.getAttribute("href");
      if (!href || href.startsWith("#")) return;
      try {
        const url = new URL(link.href, window.location.href);
        if (url.origin !== window.location.origin) return;
        if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      } catch { return; }
      play();
    };

    document.addEventListener("click", onClick, { capture: true });
    return () => { document.removeEventListener("click", onClick, { capture: true }); clear(); };
  }, [duration]);

  /* never leave the veil up if a navigation never lands */
  useEffect(() => {
    if (phase === "idle") return;
    const guard = window.setTimeout(() => setPhase("idle"), duration + 2200);
    return () => window.clearTimeout(guard);
  }, [phase, pathname, duration]);

  if (phase === "idle") return null;

  return (
    <div className={`page-fade ${phase === "out" ? "is-out" : ""}`} role="status" aria-live="polite">
      <span className="page-fade__halo" aria-hidden="true" />
      <img src="/logo-round.png" alt="" aria-hidden="true" width={120} height={120} className="page-fade__mark" />
      <span className="sr-only">Loading</span>
    </div>
  );
}
