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
  const svg = useRef<SVGSVGElement>(null);
  const force = useRef(strength);
  force.current = strength;
  const pulses = useRef<{ x: number; y: number; t: number }[]>([]);
  useEffect(() => {
    if (pulse?.n) pulses.current.push({ x: pulse.x, y: pulse.y, t: performance.now() });
  }, [pulse]);

  useEffect(() => {
    const el = host.current, s = svg.current;
    if (!el || !s) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let lines: Pt[][] = [];
    let paths: SVGPathElement[] = [];
    let w = 0, h = 0, raf = 0, visible = true;
    const mouse = { x: -10, y: 0, lx: 0, ly: 0, sx: 0, sy: 0, v: 0, vs: 0, a: 0, set: false };

    const build = () => {
      const r = el.getBoundingClientRect();
      w = r.width; h = r.height;
      s.setAttribute("width", String(w));
      s.setAttribute("height", String(h));
      const cols = Math.ceil((w + 200) / gapX), rows = Math.ceil((h + 30) / gapY);
      const x0 = (w - gapX * cols) / 2, y0 = (h - gapY * rows) / 2;
      lines = [];
      for (let i = 0; i <= cols; i++) {
        const col: Pt[] = [];
        for (let j = 0; j <= rows; j++) col.push({ x: x0 + gapX * i, y: y0 + gapY * j, wx: 0, wy: 0, cx: 0, cy: 0, vx: 0, vy: 0 });
        lines.push(col);
      }
      s.innerHTML = "";
      paths = lines.map(() => {
        const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
        p.setAttribute("fill", "none");
        p.setAttribute("stroke", "var(--line-strong)");
        p.setAttribute("stroke-width", "1");
        s.appendChild(p);
        return p;
      });
    };

    const step = (time: number) => {
      if (pulses.current.length) pulses.current = pulses.current.filter((q) => time - q.t < 2400);
      // smooth the cursor and measure its speed
      mouse.sx += (mouse.x - mouse.sx) * 0.1;
      mouse.sy += (mouse.y - mouse.sy) * 0.1;
      const dx = mouse.x - mouse.lx, dy = mouse.y - mouse.ly;
      const d = Math.hypot(dx, dy);
      mouse.v = d;
      mouse.vs += (d - mouse.vs) * 0.1;
      mouse.vs = Math.min(100, mouse.vs);
      mouse.lx = mouse.x; mouse.ly = mouse.y;
      mouse.a = Math.atan2(dy, dx);

      for (let i = 0; i < lines.length; i++) {
        let d = "";
        const col = lines[i];
        for (let j = 0; j < col.length; j++) {
          const p = col[j];
          const move = perlin2((p.x + time * 0.0125) * 0.002, (p.y + time * 0.005) * 0.0015) * 12;
          p.wx = Math.cos(move) * 24;
          p.wy = Math.sin(move) * 12;
          if (mouse.set) {
            const ddx = p.x - mouse.sx, ddy = p.y - mouse.sy;
            const dist = Math.hypot(ddx, ddy);
            const l = Math.max(175, mouse.vs);
            if (dist < l) {
              const f = Math.cos(dist * 0.001) * (1 - dist / l);
              p.vx += Math.cos(mouse.a) * f * l * mouse.vs * 0.00065 * force.current;
              p.vy += Math.sin(mouse.a) * f * l * mouse.vs * 0.00065 * force.current;
            }
          }
          for (const q of pulses.current) {
            const age = (time - q.t) / 1000, ring = age * 820;
            const ex = p.x - q.x, ey = p.y - q.y, dd = Math.hypot(ex, ey) || 1;
            const band = 1 - Math.min(1, Math.abs(dd - ring) / 60);
            if (band > 0 && age < 2.4) { p.vx += (ex / dd) * band * 1.6; p.vy += (ey / dd) * band * 1.6; }
          }
          p.vx += -p.cx * 0.005;
          p.vy += -p.cy * 0.005;
          p.vx *= 0.925; p.vy *= 0.925;
          p.cx = Math.max(-100, Math.min(100, p.cx + p.vx * 2));
          p.cy = Math.max(-100, Math.min(100, p.cy + p.vy * 2));
          const x = p.x + p.wx + p.cx, y = p.y + p.wy + p.cy;
          d += (j === 0 ? "M " : "L ") + x.toFixed(1) + " " + y.toFixed(1) + " ";
        }
        paths[i].setAttribute("d", d);
      }
    };

    const loop = (t: number) => {
      if (visible) step(t);
      raf = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      if (!mouse.set) { mouse.sx = mouse.lx = mouse.x; mouse.sy = mouse.ly = mouse.y; mouse.set = true; }
    };

    build();
    step(0);
    if (!reduce) {
      raf = requestAnimationFrame(loop);
      window.addEventListener("pointermove", onMove, { passive: true });
    }
    const ro = new ResizeObserver(() => { build(); step(performance.now()); });
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      ro.disconnect();
      io.disconnect();
    };
  }, [gapX, gapY]);

  return (
    <div ref={host} className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden="true">
      <svg ref={svg} className="absolute inset-0 block" style={{ maskImage: "radial-gradient(ellipse at center, black 45%, transparent 92%)", WebkitMaskImage: "radial-gradient(ellipse at center, black 45%, transparent 92%)" }} />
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
