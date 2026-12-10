"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, Gift } from "lucide-react";
import { gsap } from "gsap";
import { BRAND } from "@/lib/site";

/**
 * The opening moment: a wrapped gift that unties itself.
 *
 * Plays once per full page load. It unwraps on its own after a short beat,
 * so it reads as a loader rather than a gate, but a tap opens it straight
 * away and Skip is always there. Reduced motion skips it entirely.
 */
export default function RibbonIntro({ onFinish, autoAfter = 1000 }: { onFinish: () => void; autoAfter?: number }) {
  const overlay = useRef<HTMLDivElement>(null);
  const bowLeft = useRef<SVGPathElement>(null);
  const bowRight = useRef<SVGPathElement>(null);
  const tailLeft = useRef<SVGPathElement>(null);
  const tailRight = useRef<SVGPathElement>(null);
  const knot = useRef<SVGGElement>(null);
  const [burst, setBurst] = useState(false);
  const [gone, setGone] = useState(false);
  const opening = useRef(false);
  const timeline = useRef<gsap.core.Timeline | null>(null);

  const close = useCallback(() => {
    document.body.classList.remove("intro-locked");
    setGone(true);
    onFinish();
  }, [onFinish]);

  const unwrap = useCallback(() => {
    if (opening.current) return;
    opening.current = true;
    setBurst(true);
    const tl = gsap.timeline({ onComplete: close });
    timeline.current = tl;
    tl.timeScale(1.8);
    tl.to(".intro-copy", { y: -46, opacity: 0, duration: 0.34, ease: "power2.out" }, 0)
      .to(".intro-brand", { y: -26, opacity: 0, duration: 0.4, ease: "power2.out" }, 0)
      .to(".intro-spark", { scale: 2.4, opacity: 0, duration: 0.7, ease: "power2.out", stagger: 0.07 }, 0)
      .to(knot.current, { scale: 1.32, transformOrigin: "50% 50%", duration: 0.16, ease: "power2.out" }, 0)
      .to(knot.current, { scale: 0, opacity: 0, transformOrigin: "50% 50%", duration: 0.3, ease: "power2.in" }, 0.18)
      .to(bowLeft.current, { x: -240, y: -74, rotate: -44, opacity: 0, transformOrigin: "100% 50%", duration: 0.68, ease: "power3.out" }, 0.16)
      .to(bowRight.current, { x: 240, y: -74, rotate: 44, opacity: 0, transformOrigin: "0% 50%", duration: 0.68, ease: "power3.out" }, 0.16)
      .to(tailLeft.current, { x: -180, y: 120, rotate: -36, opacity: 0, duration: 0.62, ease: "power2.out" }, 0.16)
      .to(tailRight.current, { x: 180, y: 120, rotate: 36, opacity: 0, duration: 0.62, ease: "power2.out" }, 0.16)
      .to(".band-h-left", { xPercent: -102, duration: 0.78, ease: "power3.inOut" }, 0.3)
      .to(".band-h-right", { xPercent: 102, duration: 0.78, ease: "power3.inOut" }, 0.3)
      .to(".band-v-top", { yPercent: -102, duration: 0.78, ease: "power3.inOut" }, 0.3)
      .to(".band-v-bottom", { yPercent: 102, duration: 0.78, ease: "power3.inOut" }, 0.3)
      .to(".gift-left", { rotateY: -98, xPercent: -14, duration: 1.1, ease: "power3.inOut" }, 0.56)
      .to(".gift-right", { rotateY: 98, xPercent: 14, duration: 1.1, ease: "power3.inOut" }, 0.56)
      .to(".gift-sheen", { opacity: 0, duration: 0.5 }, 0.7)
      .to(overlay.current, { backgroundColor: "rgba(250,245,253,0)", duration: 0.5, ease: "power1.in" }, 0.72)
      .to(overlay.current, { opacity: 0, duration: 0.46, ease: "power1.in" }, 1.2);
  }, [close]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { close(); return; }
    document.body.classList.add("intro-locked");
    const timer = window.setTimeout(unwrap, autoAfter);
    return () => {
      window.clearTimeout(timer);
      timeline.current?.kill();
      opening.current = false;
      document.body.classList.remove("intro-locked");
    };
  }, [close, unwrap, autoAfter]);

  if (gone) return null;

  return (
    <div
      ref={overlay}
      className="intro-gift"
      onClick={unwrap}
      role="button"
      tabIndex={0}
      aria-label={`Unwrap ${BRAND.name}`}
      onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); unwrap(); } }}
    >
      <div className="gift-panel gift-left" />
      <div className="gift-panel gift-right" />
      <div className="gift-sheen" />
      <div className={`intro-confetti ${burst ? "is-burst" : ""}`} aria-hidden="true">
        {Array.from({ length: 20 }, (_, i) => {
          const angle = i * Math.PI * 2 / 20;
          return <span key={i} className={`intro-confetti-piece piece-${i % 3}`} style={{
            "--angle": `${i * 18}deg`, "--dx": `${Math.cos(angle) * 160}px`,
            "--dy": `${Math.sin(angle) * 160}px`, "--tint": ["#9340c2", "#c9a15b", "#d4a1ec", "#6d2187"][i % 4]
          } as React.CSSProperties}><i /></span>;
        })}
      </div>
      <div className="intro-spark spark-one">&#10022;</div>
      <div className="intro-spark spark-two">&#10023;</div>
      <div className="intro-spark spark-three">&#10022;</div>
      <div className="band-h-left" />
      <div className="band-h-right" />
      <div className="band-v-top" />
      <div className="band-v-bottom" />

      <div className="intro-brand">
        <img src="/logo-round.png" alt="" aria-hidden="true" width={54} height={54} />
        {BRAND.name.toUpperCase()}<span>{BRAND.tagline}</span>
      </div>

      <svg className="bow-art" viewBox="0 0 400 270" aria-hidden="true">
        <defs>
          <linearGradient id="riGold" x1="0" x2="1" y1="0" y2="1">
            <stop stopColor="#F3E4FB" /><stop offset=".45" stopColor="#A95FD0" /><stop offset="1" stopColor="#DCBCF0" />
          </linearGradient>
          <linearGradient id="riDeep" x1="0" x2="1">
            <stop stopColor="#6D2187" /><stop offset=".5" stopColor="#C58FE2" /><stop offset="1" stopColor="#6D2187" />
          </linearGradient>
        </defs>
        <path ref={tailLeft} d="M190 150 C152 196 132 220 112 262 L180 230 L200 160Z" fill="url(#riDeep)" stroke="#F6ECFC" strokeWidth="3" />
        <path ref={tailRight} d="M210 150 C248 196 268 220 288 262 L220 230 L200 160Z" fill="url(#riDeep)" stroke="#F6ECFC" strokeWidth="3" />
        <path ref={bowLeft} d="M200 132 C122 36 18 58 54 132 C80 188 150 168 200 142Z" fill="url(#riGold)" stroke="#F6ECFC" strokeWidth="4" />
        <path ref={bowRight} d="M200 132 C278 36 382 58 346 132 C320 188 250 168 200 142Z" fill="url(#riGold)" stroke="#F6ECFC" strokeWidth="4" />
        <g ref={knot}>
          <ellipse cx="200" cy="140" rx="36" ry="30" fill="url(#riDeep)" stroke="#F6ECFC" strokeWidth="4" />
          <ellipse cx="200" cy="136" rx="23" ry="19" fill="url(#riGold)" />
        </g>
      </svg>

      <div className="intro-copy">
        <span className="eyebrow light">A WORLD OF THOUGHTFUL SURPRISES</span>
        <h1>Every gift<br /><i>begins</i> with a feeling.</h1>
        <p>There&apos;s something wonderful waiting inside.</p>
        <span className="tap-hint"><Gift size={15} /> UNWRAPPING…</span>
      </div>

      <button className="skip-intro" onClick={e => { e.stopPropagation(); close(); }}>
        Skip <ArrowUpRight size={14} />
      </button>
    </div>
  );
}
