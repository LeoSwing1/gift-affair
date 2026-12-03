/**
 * Dependency-free confetti burst on a single shared, pointer-transparent canvas.
 * Shapes are gift-themed: ribbon strips, square "gift tags" and round knots.
 * Respects prefers-reduced-motion by doing nothing.
 */

type Piece = {
  x: number; y: number; vx: number; vy: number;
  rot: number; vr: number; w: number; h: number;
  color: string; shape: "strip" | "tag" | "knot"; life: number; ttl: number;
};

const COLORS = ["#ff0f6b", "#ff9d00", "#ffd23f", "#7b2bff", "#00c2a3", "#fff6cf"];

let canvas: HTMLCanvasElement | null = null;
let ctx: CanvasRenderingContext2D | null = null;
let pieces: Piece[] = [];
let raf = 0;

function reduced() {
  return typeof window === "undefined" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function ensureCanvas() {
  if (canvas) return;
  canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, {
    position: "fixed", inset: "0", width: "100%", height: "100%",
    pointerEvents: "none", zIndex: "95"
  } as CSSStyleDeclaration);
  document.body.appendChild(canvas);
  ctx = canvas.getContext("2d");
  resize();
  window.addEventListener("resize", resize, { passive: true });
}

function resize() {
  if (!canvas) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function draw() {
  if (!ctx || !canvas) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);

  pieces = pieces.filter(p => p.life < p.ttl);
  for (const p of pieces) {
    p.life += 1;
    p.vy += 0.17;          // gravity
    p.vx *= 0.995;         // drag
    p.x += p.vx;
    p.y += p.vy;
    p.rot += p.vr;

    const fade = Math.max(0, 1 - p.life / p.ttl);
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.color;
    if (p.shape === "knot") {
      ctx.beginPath();
      ctx.ellipse(0, 0, p.w / 2, p.h / 2, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.shape === "strip") {
      // a curling ribbon strip
      ctx.scale(1, Math.cos(p.life / 6) * 0.7 + 0.3);
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    } else {
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    }
    ctx.restore();
  }

  if (pieces.length) raf = requestAnimationFrame(draw);
  else { cancelAnimationFrame(raf); raf = 0; }
}

export type BurstOptions = {
  /** viewport coords; defaults to the centre of the screen */
  x?: number; y?: number;
  count?: number;
  /** upward bias, 0–1 */
  power?: number;
  spread?: number;
};

export function burst(options: BurstOptions = {}) {
  if (reduced()) return;
  ensureCanvas();
  const {
    x = window.innerWidth / 2,
    y = window.innerHeight / 2,
    count = 60,
    power = 1,
    spread = Math.PI
  } = options;

  for (let i = 0; i < count; i++) {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * spread;
    const speed = (4 + Math.random() * 7) * power;
    const shape: Piece["shape"] = Math.random() < 0.45 ? "strip" : Math.random() < 0.7 ? "tag" : "knot";
    pieces.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.3,
      w: shape === "strip" ? 5 + Math.random() * 4 : 7 + Math.random() * 6,
      h: shape === "strip" ? 13 + Math.random() * 10 : 7 + Math.random() * 6,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      shape,
      life: 0,
      ttl: 95 + Math.random() * 65
    });
  }
  // hard cap so a mash of clicks cannot stack frames
  if (pieces.length > 520) pieces = pieces.slice(-520);
  if (!raf) raf = requestAnimationFrame(draw);
}

/** Burst from an element's centre — used for add-to-cart buttons. */
export function burstFrom(el: Element | null, options: BurstOptions = {}) {
  if (!el) return burst(options);
  const r = el.getBoundingClientRect();
  burst({ x: r.left + r.width / 2, y: r.top + r.height / 2, ...options });
}

/** A wider celebration used on order confirmation. */
export function celebrate() {
  if (reduced()) return;
  const w = window.innerWidth;
  burst({ x: w * 0.2, y: window.innerHeight * 0.55, count: 55, power: 1.15 });
  setTimeout(() => burst({ x: w * 0.8, y: window.innerHeight * 0.5, count: 55, power: 1.15 }), 160);
  setTimeout(() => burst({ x: w * 0.5, y: window.innerHeight * 0.42, count: 75, power: 1.3 }), 320);
}
