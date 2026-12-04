"use client";

import { useEffect, useRef } from "react";

type Star = { r: number; a: number; speed: number; size: number; tint: string; tail: number };
type Mote = { x: number; y: number; vx: number; vy: number; size: number; tint: string; phase: number };

const TINTS = ["#c999e3", "#e0bff2", "#c9a15b", "#f6eeda", "#a95fd0"];

/**
 * Live canvas behind the promise section: stars revolving on concentric
 * orbits plus motes drifting freely. Rendering pauses whenever the section
 * is off screen or the tab is hidden, so it costs nothing while unseen.
 */
export default function ParticleField({
  stars = 34,
  motes = 26,
  rings = 3
}: {
  stars?: number;
  motes?: number;
  rings?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0, height = 0, dpr = 1;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width; height = rect.height;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const rand = (min: number, max: number) => min + Math.random() * (max - min);

    const starField: Star[] = Array.from({ length: stars }, (_, i) => {
      const ring = i % rings;
      const base = 0.2 + ring * 0.13;
      return {
        r: base + rand(-0.025, 0.025),
        a: Math.random() * Math.PI * 2,
        speed: (0.00022 + ring * 0.00009) * (ring % 2 ? -1 : 1),
        size: rand(1.1, 2.6),
        tint: TINTS[i % TINTS.length],
        tail: rand(0.05, 0.16)
      };
    });

    const moteField: Mote[] = Array.from({ length: motes }, (_, i) => ({
      x: Math.random(), y: Math.random(),
      vx: rand(-0.00013, 0.00013),
      vy: rand(-0.00011, 0.00011),
      size: rand(0.9, 2.4),
      tint: TINTS[(i + 2) % TINTS.length],
      phase: Math.random() * Math.PI * 2
    }));

    const drawStar = (x: number, y: number, size: number, tint: string, alpha: number) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = tint;
      ctx.beginPath();
      // a four-point sparkle rather than a plain dot
      ctx.moveTo(x, y - size * 2.4);
      ctx.quadraticCurveTo(x + size * 0.34, y - size * 0.34, x + size * 2.4, y);
      ctx.quadraticCurveTo(x + size * 0.34, y + size * 0.34, x, y + size * 2.4);
      ctx.quadraticCurveTo(x - size * 0.34, y + size * 0.34, x - size * 2.4, y);
      ctx.quadraticCurveTo(x - size * 0.34, y - size * 0.34, x, y - size * 2.4);
      ctx.fill();
      ctx.restore();
    };

    let raf = 0;
    let time = 0;
    let running = false;

    const frame = () => {
      time += 16;
      const cx = width / 2;
      const cy = height / 2;
      const unit = Math.min(width, height);

      ctx.clearRect(0, 0, width, height);

      // faint orbit guides
      ctx.save();
      ctx.strokeStyle = "#c999e3";
      ctx.globalAlpha = 0.09;
      ctx.lineWidth = 1;
      for (let ring = 0; ring < rings; ring++) {
        ctx.beginPath();
        ctx.arc(cx, cy, unit * (0.2 + ring * 0.13), 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      for (const star of starField) {
        star.a += star.speed * 16;
        const radius = unit * star.r;
        const x = cx + Math.cos(star.a) * radius * 1.5;
        const y = cy + Math.sin(star.a) * radius;
        // a short trailing streak along the orbit
        ctx.save();
        ctx.globalAlpha = 0.14;
        ctx.strokeStyle = star.tint;
        ctx.lineWidth = star.size * 0.7;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, star.a - Math.sign(star.speed) * star.tail, star.a);
        ctx.stroke();
        ctx.restore();
        drawStar(x, y, star.size, star.tint, 0.55 + Math.sin(time / 700 + star.a) * 0.25);
      }

      for (const mote of moteField) {
        mote.x += mote.vx * 16;
        mote.y += mote.vy * 16;
        if (mote.x < -0.05) mote.x = 1.05;
        if (mote.x > 1.05) mote.x = -0.05;
        if (mote.y < -0.05) mote.y = 1.05;
        if (mote.y > 1.05) mote.y = -0.05;
        const bob = Math.sin(time / 900 + mote.phase) * 4;
        ctx.save();
        ctx.globalAlpha = 0.3 + Math.sin(time / 800 + mote.phase) * 0.18;
        ctx.fillStyle = mote.tint;
        ctx.beginPath();
        ctx.arc(mote.x * width, mote.y * height + bob, mote.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      raf = requestAnimationFrame(frame);
    };

    const start = () => { if (!running && !reduced) { running = true; raf = requestAnimationFrame(frame); } };
    const stop = () => { running = false; cancelAnimationFrame(raf); };

    if (reduced) { frame(); cancelAnimationFrame(raf); }

    const io = typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver(entries => {
          for (const entry of entries) entry.isIntersecting ? start() : stop();
        }, { threshold: 0.01 })
      : null;
    io ? io.observe(canvas) : start();

    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVisibility);

    const onResize = () => { resize(); };
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      stop();
      io?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", onResize);
    };
  }, [stars, motes, rings]);

  return <canvas ref={ref} className="particle-field" aria-hidden="true" />;
}
