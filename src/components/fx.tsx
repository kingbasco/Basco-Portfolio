/* Interaction pieces rebuilt from the Noirspace template:
   - WaveLines: vertical hairlines that drift with noise and bend away from the cursor
   - Roll: letters that roll down one by one on hover, swapping to the accent colour
   - ArrowSwap: the arrow that exits top-right while a new one enters bottom-left */
import { ArrowUpRightIcon } from "@phosphor-icons/react";
import { useEffect, useRef, type ReactNode } from "react";

/* ---------- 2D Perlin noise (classic, compact) ---------- */
const perm = (() => {
  const p = new Uint8Array(512);
  const base = Array.from({ length: 256 }, (_, i) => i);
  let seed = 1337;
  for (let i = 255; i > 0; i--) {
    seed = (seed * 16807) % 2147483647;
    const j = seed % (i + 1);
    [base[i], base[j]] = [base[j], base[i]];
  }
  for (let i = 0; i < 512; i++) p[i] = base[i & 255];
  return p;
})();
const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const grad = (h: number, x: number, y: number) => ((h & 1) ? -x : x) + ((h & 2) ? -y : y);
function perlin2(x: number, y: number) {
  const X = Math.floor(x) & 255, Y = Math.floor(y) & 255;
  x -= Math.floor(x); y -= Math.floor(y);
  const u = fade(x), v = fade(y);
  const a = perm[X] + Y, b = perm[X + 1] + Y;
  const l1 = grad(perm[a], x, y) + u * (grad(perm[b], x - 1, y) - grad(perm[a], x, y));
  const l2 = grad(perm[a + 1], x, y - 1) + u * (grad(perm[b + 1], x - 1, y - 1) - grad(perm[a + 1], x, y - 1));
  return l1 + v * (l2 - l1);
}

type Pt = { x: number; y: number; wx: number; wy: number; cx: number; cy: number; vx: number; vy: number };

/** Interactive wave lines. Fills its (relative) parent. */
export function WaveLines({ gapX = 80, gapY = 16, className = "", strength = 1, pulse }: { gapX?: number; gapY?: number; className?: string; strength?: number; pulse?: { n: number; x: number; y: number } }) {
  const host = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const force = useRef(strength);
  force.current = strength;
  const pulses = useRef<{ x: number; y: number; t: number }[]>([]);
  useEffect(() => {
    if (pulse?.n) pulses.current.push({ x: pulse.x, y: pulse.y, t: performance.now() });
  }, [pulse]);

  useEffect(() => {
    const el = host.current, c = cv.current;
    if (!el || !c) return;
    const ctx = c.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let lines: Pt[][] = [];
    let fade: number[][] = [];
    let w = 0, h = 0, dpr = 1, raf = 0, visible = true, last = 0;
    let stroke = "rgb(201 186 232 / 0.17)";
    const mouse = { x: -10, y: 0, lx: 0, ly: 0, sx: 0, sy: 0, v: 0, vs: 0, a: 0, set: false };
    const readColor = () => { stroke = getComputedStyle(document.documentElement).getPropertyValue("--line-strong").trim() || stroke; };

    const build = () => {
      const r = el.getBoundingClientRect();
      w = r.width; h = r.height; dpr = Math.min(1.5, window.devicePixelRatio || 1);
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
      c.style.width = w + "px"; c.style.height = h + "px";
      const cols = Math.ceil((w + 200) / gapX), rows = Math.ceil((h + 30) / gapY);
      const x0 = (w - gapX * cols) / 2, y0 = (h - gapY * rows) / 2;
      lines = []; fade = [];
      for (let i = 0; i <= cols; i++) {
        const col: Pt[] = [], f: number[] = [];
        for (let j = 0; j <= rows; j++) {
          const x = x0 + gapX * i, y = y0 + gapY * j;
          col.push({ x, y, wx: 0, wy: 0, cx: 0, cy: 0, vx: 0, vy: 0 });
          // same oval fade the old CSS mask gave, baked in once
          const ex = (x - w / 2) / (w / 2), ey = (y - h / 2) / (h / 2);
          const d = Math.hypot(ex, ey) / Math.SQRT2;
          f.push(d < 0.45 ? 1 : Math.max(0, 1 - (d - 0.45) / 0.47));
        }
        lines.push(col); fade.push(f);
      }
    };

    const step = (time: number, dt: number) => {
      if (pulses.current.length) pulses.current = pulses.current.filter((q) => time - q.t < 2400);
      const k = dt * 60; // keep the original per-frame tuning at any refresh rate
      mouse.sx += (mouse.x - mouse.sx) * (1 - Math.pow(0.9, k));
      mouse.sy += (mouse.y - mouse.sy) * (1 - Math.pow(0.9, k));
      const dx = mouse.x - mouse.lx, dy = mouse.y - mouse.ly;
      const d = Math.hypot(dx, dy);
      mouse.v = d;
      mouse.vs += (d - mouse.vs) * (1 - Math.pow(0.9, k));
      mouse.vs = Math.min(100, mouse.vs);
      mouse.lx = mouse.x; mouse.ly = mouse.y;
      mouse.a = Math.atan2(dy, dx);
      const damp = Math.pow(0.925, k);

      for (let i = 0; i < lines.length; i++) {
        const col = lines[i];
        for (let j = 0; j < col.length; j++) {
          const p = col[j];
          const move = perlin2((p.x + time * 0.0125) * 0.002, (p.y + time * 0.005) * 0.0015) * 12;
          p.wx = Math.cos(move) * 24;
          p.wy = Math.sin(move) * 12;
          if (mouse.set) {
            const ddx = p.x - mouse.sx, ddy = p.y - mouse.sy;
            const l = Math.max(175, mouse.vs);
            if (ddx * ddx + ddy * ddy < l * l) {
              const dist = Math.hypot(ddx, ddy);
              const f = Math.cos(dist * 0.001) * (1 - dist / l);
              p.vx += Math.cos(mouse.a) * f * l * mouse.vs * 0.00065 * force.current * k;
              p.vy += Math.sin(mouse.a) * f * l * mouse.vs * 0.00065 * force.current * k;
            }
          }
          for (const q of pulses.current) {
            const age = (time - q.t) / 1000, ring = age * 820;
            const ex = p.x - q.x, ey = p.y - q.y, dd = Math.hypot(ex, ey) || 1;
            const band = 1 - Math.min(1, Math.abs(dd - ring) / 60);
            if (band > 0 && age < 2.4) { p.vx += (ex / dd) * band * 1.6 * k; p.vy += (ey / dd) * band * 1.6 * k; }
          }
          p.vx += -p.cx * 0.005 * k;
          p.vy += -p.cy * 0.005 * k;
          p.vx *= damp; p.vy *= damp;
          p.cx = Math.max(-100, Math.min(100, p.cx + p.vx * 2 * k));
          p.cy = Math.max(-100, Math.min(100, p.cy + p.vy * 2 * k));
        }
      }
    };

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.lineWidth = 1;
      ctx.strokeStyle = stroke;
      // draw in four opacity bands so the edges fade without a CSS mask
      for (const band of [0.25, 0.5, 0.75, 1]) {
        ctx.globalAlpha = band;
        ctx.beginPath();
        for (let i = 0; i < lines.length; i++) {
          const col = lines[i], f = fade[i];
          let pen = false;
          for (let j = 0; j < col.length; j++) {
            const inBand = f[j] > band - 0.25 && f[j] <= band;
            const nextIn = j + 1 < col.length && f[j + 1] > band - 0.25 && f[j + 1] <= band;
            if (!inBand && !nextIn) { pen = false; continue; }
            const p = col[j];
            const x = p.x + p.wx + p.cx, y = p.y + p.wy + p.cy;
            if (!pen) { ctx.moveTo(x, y); pen = true; } else ctx.lineTo(x, y);
          }
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };

    const loop = (t: number) => {
      const dt = Math.min(0.05, last ? (t - last) / 1000 : 1 / 60);
      last = t;
      if (visible) { step(t, dt); draw(); }
      raf = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      if (!mouse.set) { mouse.sx = mouse.lx = mouse.x; mouse.sy = mouse.ly = mouse.y; mouse.set = true; }
    };

    readColor();
    build();
    step(0, 1 / 60);
    draw();
    const mo = new MutationObserver(() => { readColor(); draw(); });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    if (!reduce) {
      raf = requestAnimationFrame(loop);
      window.addEventListener("pointermove", onMove, { passive: true });
    }
    const ro = new ResizeObserver(() => { build(); step(performance.now(), 1 / 60); draw(); });
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      mo.disconnect();
      ro.disconnect();
      io.disconnect();
    };
  }, [gapX, gapY]);

  return (
    <div ref={host} className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden="true">
      <canvas ref={cv} className="absolute inset-0 block" />
    </div>
  );
}

/** Letters roll down on hover of the nearest `.roll-host`, each a moment after the last. */
export function Roll({ text, className = "" }: { text: string; className?: string }) {
  return (
    <span className={`roll ${className}`} aria-label={text}>
      {[...text].map((c, i) => {
        const ch = c === " " ? " " : c;
        return (
          <span key={i} className="roll-ch" style={{ ["--i" as string]: i }} aria-hidden="true">
            <span>{ch}</span>
            <span>{ch}</span>
          </span>
        );
      })}
    </span>
  );
}

/** Arrow that leaves top-right as a fresh one slides in from bottom-left. */
export function ArrowSwap({ size = 18 }: { size?: number }) {
  return (
    <span className="arrow-swap" style={{ width: size, height: size }} aria-hidden="true">
      <ArrowUpRightIcon size={size} />
      <ArrowUpRightIcon size={size} />
    </span>
  );
}

/** Template-style button content: label + swapping arrow. Put inside an element with .btn */
export function BtnInner({ children, arrow = true }: { children: ReactNode; arrow?: boolean }) {
  return (
    <>
      <span className="relative z-10">{children}</span>
      {arrow && <span className="relative z-10"><ArrowSwap /></span>}
    </>
  );
}
