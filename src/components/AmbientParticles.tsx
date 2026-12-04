"use client";

import { useEffect, useRef } from "react";

const TINTS = ["#c999e3", "#e0bff2", "#c9a15b", "#f6eeda", "#a95fd0", "#9340c2"];

type Flake = {
  x: number; y: number; vx: number; vy: number;
  size: number; tint: string; spin: number; angle: number; phase: number; alpha: number;
};

/**
 * A drifting sparkle layer over the whole site — the confetti that used to
 * live only on the home page, now on every route.
 *
 * It sits above the page but under the cursor: tiny, low-alpha marks that
 * read as texture rather than decoration you have to look past. Rendering
 * stops when the tab is hidden, the count drops on small screens, and
 * reduced-motion gets one still frame instead of a loop.
 */
export default function AmbientParticles() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.matchMedia("(max-width: 620px)").matches;
    const count = small ? 14 : 26;

    let w = 0, h = 0;
    const resize = () => {
      // these are 2-3px soft marks at low alpha — full retina density buys
      // nothing visible and quadruples the fill cost every frame
      const dpr = 1;
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const rand = (a: number, b: number) => a + Math.random() * (b - a);

    const flakes: Flake[] = Array.from({ length: count }, (_, i) => ({
      x: Math.random(), y: Math.random(),
      vx: rand(-0.00008, 0.00008),
      vy: rand(-0.00007, -0.00002),   // a slow lift, like the air in the room
      size: rand(1.4, 3.6),
      tint: TINTS[i % TINTS.length],
      spin: rand(-0.0012, 0.0012),
      angle: Math.random() * Math.PI,
      phase: Math.random() * Math.PI * 2,
      alpha: rand(0.22, 0.5)
    }));

    const sparkle = (x: number, y: number, s: number, tint: string, a: number, rot: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.globalAlpha = a;
      ctx.fillStyle = tint;
      ctx.beginPath();
      ctx.moveTo(0, -s * 2.3);
      ctx.quadraticCurveTo(s * 0.32, -s * 0.32, s * 2.3, 0);
      ctx.quadraticCurveTo(s * 0.32, s * 0.32, 0, s * 2.3);
      ctx.quadraticCurveTo(-s * 0.32, s * 0.32, -s * 2.3, 0);
      ctx.quadraticCurveTo(-s * 0.32, -s * 0.32, 0, -s * 2.3);
      ctx.fill();
      ctx.restore();
    };

    let raf = 0, t = 0, running = false;

    const frame = () => {
      t += 16;
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.x += f.vx * 16;
        f.y += f.vy * 16;
        f.angle += f.spin * 16;
        if (f.y < -0.06) { f.y = 1.06; f.x = Math.random(); }
        if (f.x < -0.06) f.x = 1.06;
        if (f.x > 1.06) f.x = -0.06;
        const sway = Math.sin(t / 2400 + f.phase) * 16;
        const pulse = f.alpha + Math.sin(t / 1300 + f.phase) * 0.14;
        sparkle(f.x * w + sway, f.y * h, f.size, f.tint, Math.max(0.06, pulse), f.angle);
      }
      raf = requestAnimationFrame(frame);
    };

    const start = () => { if (!running && !reduced) { running = true; raf = requestAnimationFrame(frame); } };
    const stop = () => { running = false; cancelAnimationFrame(raf); };

    if (reduced) { ctx.clearRect(0, 0, w, h); for (const f of flakes) sparkle(f.x * w, f.y * h, f.size, f.tint, f.alpha, f.angle); }
    else start();

    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("resize", resize, { passive: true });

    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={ref} className="ambient-particles" aria-hidden="true" />;
}
