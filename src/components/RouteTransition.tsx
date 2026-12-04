"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/**
 * Navigation feedback that starts on the click, not on the route change.
 *
 * The previous version animated only once the new route had committed, so a
 * slow page looked like nothing had happened and people clicked a second time.
 * This starts a slim satin progress bar the moment an internal link is
 * pressed, creeps while the route resolves, then completes.
 */
export default function RouteTransition() {
  const pathname = usePathname();
  const [active, setActive] = useState(false);
  const [done, setDone] = useState(false);
  const creep = useRef(0);
  const timers = useRef<number[]>([]);

  const clearTimers = () => { timers.current.forEach(window.clearTimeout); timers.current = []; };

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as HTMLElement | null)?.closest?.("a");
      if (!link) return;
      const href = link.getAttribute("href");
      if (!href || href.startsWith("#") || link.target === "_blank") return;
      if (link.hasAttribute("download")) return;
      try {
        const url = new URL(link.href, window.location.href);
        if (url.origin !== window.location.origin) return;
        if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      } catch { return; }

      clearTimers();
      creep.current = 0;
      setDone(false);
      setActive(true);
    };

    document.addEventListener("click", onClick, { capture: true });
    return () => { document.removeEventListener("click", onClick, { capture: true }); clearTimers(); };
  }, []);

  /* the route committed — finish the bar and fade it out */
  useEffect(() => {
    if (!active) return;
    clearTimers();
    setDone(true);
    timers.current.push(window.setTimeout(() => { setActive(false); setDone(false); }, 380));
    return clearTimers;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  /* safety: never leave the bar stuck if a navigation is cancelled */
  useEffect(() => {
    if (!active || done) return;
    timers.current.push(window.setTimeout(() => { setActive(false); setDone(false); }, 6000));
    return clearTimers;
  }, [active, done]);

  if (!active) return null;

  return (
    <div className={`nav-progress ${done ? "is-done" : ""}`} aria-hidden="true">
      <span />
    </div>
  );
}
