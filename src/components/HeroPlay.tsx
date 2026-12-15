/* Hero playground: small live controls that float around the hero and change it.
   Theme switch, background style (lines, dots, mesh), pull strength, density, gravity and a
   hold-to-confirm button that sends a pulse through the background. Cards can be dragged.
   Inspired by the floating control cards on uipeak.io, drawn in this site's own style. */
import { DotsSixVerticalIcon, MinusIcon, PlusIcon, ArrowUpRightIcon } from "@phosphor-icons/react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { Link } from "react-router-dom";
import { content } from "../content";

export type FieldMode = "lines" | "dots" | "mesh";
export type Play = {
  mode: FieldMode;
  pull: number; // 0..100
  density: number; // 1..5
  gravity: boolean;
  pulse: { n: number; x: number; y: number };
};
export const defaultPlay: Play = { mode: "lines", pull: 60, density: 3, gravity: false, pulse: { n: 0, x: 0, y: 0 } };

const ease = [0.16, 1, 0.3, 1] as const;

/* ---------- theme, shared with the header toggle ---------- */
type Theme = "dark" | "light";
export function useThemeState() {
  const [theme, setTheme] = useState<Theme>(() => (document.documentElement.dataset.theme as Theme) || "dark");
  useEffect(() => {
    const root = document.documentElement;
    const mo = new MutationObserver(() => setTheme((root.dataset.theme as Theme) || "dark"));
    mo.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    return () => mo.disconnect();
  }, []);
  const set = (next: Theme) => {
    const root = document.documentElement;
    root.classList.add("theme-fade");
    root.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch { /* storage unavailable */ }
    window.setTimeout(() => root.classList.remove("theme-fade"), 450);
  };
  return [theme, set] as const;
}

/* ---------- background field: dots or mesh on a canvas ---------- */
const SPACING = [46, 38, 30, 24, 19];
const CARD_W = 184;
export function FieldCanvas({ play }: { play: Play }) {
  const host = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const live = useRef(play);
  live.current = play;
  const pulses = useRef<{ x: number; y: number; t: number }[]>([]);
  const wake = useRef<() => void>(() => {});

  useEffect(() => {
    if (play.pulse.n) { pulses.current.push({ x: play.pulse.x, y: play.pulse.y, t: performance.now() }); wake.current(); }
  }, [play.pulse]);
  useEffect(() => { wake.current(); }, [play.mode, play.density, play.pull]);

  useEffect(() => {
    const el = host.current, c = cv.current;
    if (!el || !c) return;
    const ctx = c.getContext("2d", { alpha: true })!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, dpr = 1, cols = 0, rows = 0, raf = 0, visible = true, running = false, last = 0, quiet = 0;
    let px = new Float32Array(0), py = new Float32Array(0), dx = new Float32Array(0), dy = new Float32Array(0), vx = new Float32Array(0), vy = new Float32Array(0), fade = new Float32Array(0);
    const m = { x: 0, y: 0, sx: 0, sy: 0, on: false, moved: 0 };
    let ink = "#d4c8ee", accent = "#8b5cf6";
    const readColors = () => {
      const cs = getComputedStyle(document.documentElement);
      ink = cs.getPropertyValue("--ink").trim() || ink;
      accent = cs.getPropertyValue("--purple").trim() || accent;
      draw();
    };
    const build = () => {
      const r = el.getBoundingClientRect();
      w = r.width; h = r.height; dpr = Math.min(1.5, window.devicePixelRatio || 1);
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
      c.style.width = w + "px"; c.style.height = h + "px";
      const gap = SPACING[live.current.density - 1] ?? 30;
      cols = Math.ceil(w / gap) + 2; rows = Math.ceil(h / gap) + 2;
      const n = cols * rows;
      px = new Float32Array(n); py = new Float32Array(n); dx = new Float32Array(n); dy = new Float32Array(n); vx = new Float32Array(n); vy = new Float32Array(n); fade = new Float32Array(n);
      const ox = (w - (cols - 1) * gap) / 2, oy = (h - (rows - 1) * gap) / 2;
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const k = j * cols + i; px[k] = ox + i * gap; py[k] = oy + j * gap;
        // soft oval fade toward the edges, baked in once instead of a CSS mask
        const ex = (px[k] - w / 2) / (w * 0.56), ey = (py[k] - h / 2) / (h * 0.6);
        fade[k] = Math.max(0, Math.min(1, 1.25 - Math.hypot(ex, ey) * 1.1));
      }
    };
    let lastDensity = live.current.density;

    const simulate = (t: number, dt: number) => {
      const p = live.current;
      // framerate-independent smoothing
      const follow = 1 - Math.pow(0.0008, dt);
      m.sx += (m.x - m.sx) * follow; m.sy += (m.y - m.sy) * follow;
      const R = 240, k = (p.pull / 100) * 0.42;
      pulses.current = pulses.current.filter((q) => t - q.t < 2400);
      const stiff = 1 - Math.pow(0.002, dt), damp = Math.pow(0.0009, dt);
      let energy = 0;
      for (let i = 0; i < px.length; i++) {
        let tx = 0, ty = 0;
        if (m.on) {
          const ex = m.sx - px[i], ey = m.sy - py[i];
          const d2 = ex * ex + ey * ey;
          if (d2 < R * R) { const f = (1 - Math.sqrt(d2) / R) ** 2 * k; tx = ex * f; ty = ey * f; }
        }
        for (const q of pulses.current) {
          const age = (t - q.t) / 1000, ring = age * 820;
          const ex = px[i] - q.x, ey = py[i] - q.y, d = Math.hypot(ex, ey) || 1;
          const band = 1 - Math.min(1, Math.abs(d - ring) / 70);
          if (band > 0) { const a = band * 26 * (1 - age / 2.4); tx += (ex / d) * a; ty += (ey / d) * a; }
        }
        vx[i] = (vx[i] + (tx - dx[i]) * stiff) * damp;
        vy[i] = (vy[i] + (ty - dy[i]) * stiff) * damp;
        dx[i] += vx[i]; dy[i] += vy[i];
        energy += Math.abs(vx[i]) + Math.abs(vy[i]);
      }
      return energy;
    };

    function draw() {
      const p = live.current, n = px.length;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      if (p.mode === "dots") {
        // two batched passes: resting dots, then the pulled ones in the accent colour
        for (const pass of [0, 1]) {
          ctx.fillStyle = pass ? accent : ink;
          for (const band of [0.25, 0.5, 0.75, 1]) {
            ctx.globalAlpha = (pass ? 0.95 : 0.36) * band;
            ctx.beginPath();
            for (let i = 0; i < n; i++) {
              const f = fade[i];
              if (f <= band - 0.25 || f > band) continue;
              const s = Math.min(1, Math.hypot(dx[i], dy[i]) / 18);
              if ((s > 0.35) !== !!pass) continue;
              const z = 1.9 + s * 1.8;
              ctx.rect(px[i] + dx[i] - z / 2, py[i] + dy[i] - z / 2, z, z);
            }
            ctx.fill();
          }
        }
      } else {
        ctx.lineWidth = 1;
        ctx.strokeStyle = ink;
        for (const band of [0.33, 0.66, 1]) {
          ctx.globalAlpha = 0.2 * band;
          ctx.beginPath();
          for (let j = 0; j < rows; j++) for (let i = 0; i < cols - 1; i++) {
            const a = j * cols + i, b2 = a + 1;
            const f = Math.min(fade[a], fade[b2]);
            if (f <= band - 0.33 || f > band) continue;
            ctx.moveTo(px[a] + dx[a], py[a] + dy[a]); ctx.lineTo(px[b2] + dx[b2], py[b2] + dy[b2]);
          }
          for (let i = 0; i < cols; i++) for (let j = 0; j < rows - 1; j++) {
            const a = j * cols + i, b2 = a + cols;
            const f = Math.min(fade[a], fade[b2]);
            if (f <= band - 0.33 || f > band) continue;
            ctx.moveTo(px[a] + dx[a], py[a] + dy[a]); ctx.lineTo(px[b2] + dx[b2], py[b2] + dy[b2]);
          }
          ctx.stroke();
        }
        ctx.fillStyle = accent;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        for (let i = 0; i < n; i++) {
          const s = Math.hypot(dx[i], dy[i]);
          if (s < 6 || fade[i] < 0.2) continue;
          const z = Math.min(3.2, 1.6 + s / 12);
          ctx.rect(px[i] + dx[i] - z / 2, py[i] + dy[i] - z / 2, z, z);
        }
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    const loop = (t: number) => {
      const dt = Math.min(0.05, last ? (t - last) / 1000 : 1 / 60);
      last = t;
      if (live.current.density !== lastDensity) { lastDensity = live.current.density; build(); }
      const energy = simulate(t, dt);
      draw();
      // sleep once everything has settled and nothing is moving
      quiet = energy < 0.05 * Math.max(1, px.length / 400) && !pulses.current.length && t - m.moved > 400 ? quiet + 1 : 0;
      if (!visible || quiet > 20) { running = false; last = 0; return; }
      raf = requestAnimationFrame(loop);
    };
    const start = () => { if (!running && visible && !reduce) { running = true; quiet = 0; raf = requestAnimationFrame(loop); } };
    wake.current = () => { if (reduce) { build(); draw(); } else start(); };

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      m.x = e.clientX - r.left; m.y = e.clientY - r.top;
      const inside = m.y > -80 && m.y < h + 80;
      if (inside && !m.on) { m.sx = m.x; m.sy = m.y; }
      m.on = inside;
      m.moved = performance.now();
      if (inside) start();
    };
    const onLeave = () => { m.on = false; start(); };
    build(); readColors();
    const mo = new MutationObserver(readColors);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const ro = new ResizeObserver(() => { build(); draw(); });
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); });
    io.observe(el);
    if (!reduce) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
    }
    return () => {
      cancelAnimationFrame(raf); mo.disconnect(); ro.disconnect(); io.disconnect();
      window.removeEventListener("pointermove", onMove); document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={host} className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <canvas ref={cv} className="absolute inset-0 block" />
    </div>
  );
}

/* ---------- controls ---------- */
function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)}
      className={`relative h-7 w-[52px] shrink-0 transition-colors duration-300 ${on ? "bg-purple" : "bg-ink/15"}`}>
      <motion.span className="absolute left-1 top-1 block size-5 bg-paper shadow-[0_2px_6px_rgb(0_0_0/0.25)]"
        animate={{ x: on ? 24 : 0 }} transition={{ type: "spring", stiffness: 520, damping: 30 }} />
    </button>
  );
}

function Segmented({ value, onChange, options, id }: { value: string; onChange: (v: string) => void; options: [string, string][]; id: string }) {
  return (
    <div role="radiogroup" className="grid auto-cols-fr grid-flow-col bg-ink/[0.07] p-1">
      {options.map(([v, l]) => (
        <button key={v} type="button" role="radio" aria-checked={value === v} onClick={() => onChange(v)}
          className={`relative min-w-0 px-1 py-1.5 text-center text-[11px] uppercase tracking-[0.02em] transition-colors ${value === v ? "text-purple-ink" : "text-muted hover:text-ink"}`}>
          {value === v && <motion.span layoutId={`seg-${id}`} className="absolute inset-0 bg-purple" transition={{ type: "spring", stiffness: 500, damping: 36 }} />}
          <span className="relative">{l}</span>
        </button>
      ))}
    </div>
  );
}

function Range({ value, onChange, label }: { value: number; onChange: (v: number) => void; label: string }) {
  return (
    <label className="relative block h-6 w-full">
      <span className="sr-only">{label}</span>
      <span className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 bg-ink/15" />
      <span className="absolute left-0 top-1/2 h-[3px] -translate-y-1/2 bg-purple" style={{ width: `${value}%` }} />
      <span className="pointer-events-none absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 bg-ink shadow-[0_0_0_4px_var(--paper)]" style={{ left: `${value}%` }} />
      <input type="range" min={0} max={100} value={value} onChange={(e) => onChange(+e.target.value)}
        className="absolute inset-0 w-full cursor-pointer opacity-0" />
    </label>
  );
}

function Stepper({ value, onChange, min, max, label }: { value: number; onChange: (v: number) => void; min: number; max: number; label: string }) {
  return (
    <div className="flex items-center justify-between bg-ink/[0.07]">
      <button type="button" aria-label={`Less ${label}`} disabled={value <= min} onClick={() => onChange(value - 1)} className="grid size-9 place-items-center transition-colors hover:bg-ink hover:text-paper disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-ink"><MinusIcon size={14} /></button>
      <motion.span key={value} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="font-display text-lg tabular-nums" aria-live="polite">{value}</motion.span>
      <button type="button" aria-label={`More ${label}`} disabled={value >= max} onClick={() => onChange(value + 1)} className="grid size-9 place-items-center transition-colors hover:bg-ink hover:text-paper disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-ink"><PlusIcon size={14} /></button>
    </div>
  );
}

function HoldButton({ onDone, label, done }: { onDone: (el: HTMLElement) => void; label: string; done: string }) {
  const p = useMotionValue(0);
  const width = useTransform(p, (v) => `${v * 100}%`);
  const color = useTransform(p, [0, 0.5, 0.51], ["var(--ink)", "var(--ink)", "var(--purple-ink)"]);
  const [ok, setOk] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  const run = useRef<ReturnType<typeof animate> | null>(null);
  useEffect(() => {
    if (!ok) return;
    const t = window.setTimeout(() => { setOk(false); p.set(0); }, 6000);
    return () => window.clearTimeout(t);
  }, [ok, p]);
  const start = () => {
    if (ok) return;
    run.current?.stop();
    run.current = animate(p, 1, { duration: 1.1 * (1 - p.get()), ease: "linear", onComplete: () => {
      setOk(true);
      try { navigator.vibrate?.(30); } catch { /* not supported */ }
      if (ref.current) onDone(ref.current);
    } });
  };
  const stop = () => { if (!ok && p.get() < 1) { run.current?.stop(); run.current = animate(p, 0, { duration: 0.35, ease }); } };
  if (ok)
    return (
      <Link to="/contact" className="btn btn-accent min-h-10 w-full px-4 py-2 text-[13px]">
        <span>{done}</span><ArrowUpRightIcon size={14} />
      </Link>
    );
  return (
    <button ref={ref} type="button" onPointerDown={start} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop}
      onKeyDown={(e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); start(); } }}
      onKeyUp={stop} onContextMenu={(e) => e.preventDefault()}
      className="relative w-full select-none overflow-hidden px-4 py-2.5 text-[13px] uppercase tracking-[0.04em] shadow-[inset_0_0_0_1px_var(--line-strong)] [touch-action:none]">
      <motion.span className="absolute inset-y-0 left-0 bg-purple" style={{ width }} />
      <motion.span className="relative" style={{ color }}>{label}</motion.span>
    </button>
  );
}

/* ---------- a card that can be dragged and dropped by gravity ---------- */
function PlayCard({ label, extra, children, area, gravity, index, style, tilt }: {
  label: string; extra?: ReactNode; children: ReactNode; area: RefObject<HTMLElement | null>; gravity: boolean; index: number; style?: React.CSSProperties; tilt: number;
}) {
  const el = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0), y = useMotionValue(0), r = useMotionValue(tilt);
  useEffect(() => {
    const card = el.current, box = area.current;
    if (!card || !box) return;
    if (gravity) {
      const floor = box.clientHeight - 28 - card.offsetTop - card.offsetHeight;
      const slot = Math.min(CARD_W + 14, (box.clientWidth - 48) / 6);
      const sx = (box.clientWidth - slot * 6) / 2 + slot * index + (slot - CARD_W) / 2;
      animate(x, sx - card.offsetLeft, { type: "spring", stiffness: 120, damping: 16, delay: index * 0.06 });
      animate(y, floor, { type: "spring", stiffness: 210, damping: 13, mass: 1.1, delay: index * 0.06 });
      animate(r, (index % 2 ? 1 : -1) * (3 + index * 1.3), { type: "spring", stiffness: 160, damping: 10, delay: index * 0.06 });
    } else {
      animate(x, 0, { type: "spring", stiffness: 180, damping: 18 });
      animate(y, 0, { type: "spring", stiffness: 180, damping: 18, delay: index * 0.04 });
      animate(r, tilt, { type: "spring", stiffness: 180, damping: 14 });
    }
  }, [gravity, area, index, tilt, x, y, r]);
  return (
    <motion.div
      ref={el}
      drag
      dragConstraints={area}
      dragElastic={0.12}
      dragMomentum
      whileDrag={{ scale: 1.05, zIndex: 30, cursor: "grabbing" }}
      style={{ x, y, rotate: r, ...style }}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, delay: 0.9 + index * 0.08, ease }}
      className="absolute z-20 w-[184px] cursor-grab bg-card p-3 shadow-[inset_0_0_0_1px_var(--line-strong),0_24px_48px_-24px_rgb(0_0_0/0.45)] [will-change:transform]"
    >
      <Head label={label} extra={extra} />
      <div onPointerDown={(e) => e.stopPropagation()} className="cursor-auto">{children}</div>
    </motion.div>
  );
}
function Head({ label, extra }: { label: string; extra?: ReactNode }) {
  return (
    <div className="mb-2.5 flex items-center justify-between text-[10.5px] uppercase tracking-[0.08em] text-muted">
      <span>{label}</span>
      <span className="flex items-center gap-2">{extra}<DotsSixVerticalIcon size={13} aria-hidden="true" /></span>
    </div>
  );
}

/* ---------- all the controls ---------- */
function useControls(play: Play, set: (p: Partial<Play>) => void, area: RefObject<HTMLElement | null>) {
  const [theme, setTheme] = useThemeState();
  const t = content.hero.playground;
  const onHold = (el: HTMLElement) => {
    const box = area.current?.getBoundingClientRect(), r = el.getBoundingClientRect();
    set({ pulse: { n: play.pulse.n + 1, x: r.left + r.width / 2 - (box?.left ?? 0), y: r.top + r.height / 2 - (box?.top ?? 0) } });
  };
  return {
    theme: { label: "Switch", body: (
      <div className="flex items-center justify-between"><span className="text-sm">{theme === "light" ? "Light" : "Dark"}</span><Switch on={theme === "light"} onChange={(v) => setTheme(v ? "light" : "dark")} label="Light mode" /></div>
    ) },
    mode: { label: "Background", body: (
      <Segmented id="mode" value={play.mode} onChange={(v) => set({ mode: v as FieldMode })} options={[["lines", "Lines"], ["dots", "Dots"], ["mesh", "Mesh"]]} />
    ) },
    pull: { label: "Pull", extra: <span className="tabular-nums text-ink">{play.pull}</span>, body: <Range value={play.pull} onChange={(v) => set({ pull: v })} label="Pull strength" /> },
    hold: { label: "Hold to confirm", body: <HoldButton onDone={onHold} label={t?.hold || "Hold to say hi"} done={t?.done || "Let's talk"} /> },
    density: { label: "Density", body: <Stepper value={play.density} onChange={(v) => set({ density: v })} min={1} max={5} label="dense" /> },
    gravity: { label: "Switch", body: (
      <div className="flex items-center justify-between"><span className="text-sm">Gravity</span><Switch on={play.gravity} onChange={(v) => set({ gravity: v })} label="Gravity" /></div>
    ) },
  };
}

/** Floating cards around the hero on wide screens. */
export function PlayFloat({ play, set, area }: { play: Play; set: (p: Partial<Play>) => void; area: RefObject<HTMLElement | null> }) {
  const c = useControls(play, set, area);
  // Cards sit in the gap between the copy and the badge, so measure it.
  const [gap, setGap] = useState<{ c: number; w: number } | null>(null);
  useEffect(() => {
    const box = area.current;
    if (!box) return;
    const measure = () => {
      const b = box.getBoundingClientRect();
      const copy = box.querySelector("[data-hero-copy]")?.getBoundingClientRect();
      const badge = box.querySelector("[data-hero-badge]")?.getBoundingClientRect();
      if (!copy || !badge) return;
      // right edge of the actual text, not of the block boxes
      let right = copy.left;
      const walk = document.createTreeWalker(box.querySelector("[data-hero-copy]")!, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        if (!n.textContent?.trim() || n.parentElement?.closest("[data-play-row], .sr-only")) continue;
        range.selectNodeContents(n);
        right = Math.max(right, range.getBoundingClientRect().right);
      }
      const l = right - b.left + 24;
      const r = badge.left - b.left - 28;
      setGap({ c: (l + r) / 2, w: r - l });
    };
    measure();
    document.fonts?.ready.then(measure);
    const t1 = window.setTimeout(measure, 1200), t2 = window.setTimeout(measure, 2600);
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    return () => { ro.disconnect(); window.clearTimeout(t1); window.clearTimeout(t2); };
  }, [area]);
  const fits = gap && gap.w >= 196;
  const mid = (dx: number) => (gap ? `${gap.c - CARD_W / 2 + dx}px` : "50%");
  const spots: [keyof typeof c, React.CSSProperties, number][] = [
    ["theme", { left: mid(-6), top: "17%" }, -2],
    ["mode", { left: mid(10), top: "33%" }, 1.5],
    ["pull", { left: mid(-10), top: "49%" }, -1],
    ["hold", { left: mid(8), top: "65%" }, 2],
    ["density", { left: "5.5%", top: "86%" }, 1.5],
    ["gravity", { left: mid(0), top: "84%" }, -2],
  ];
  if (!fits) return null;
  return (
    <div data-play-float className="pointer-events-none absolute inset-0 z-20 hidden lg:block">
      {spots.map(([k, s, tilt], i) => (
        <div key={k} className="pointer-events-auto contents">
          <PlayCard label={c[k].label} extra={"extra" in c[k] ? (c[k] as { extra: ReactNode }).extra : undefined} area={area} gravity={play.gravity} index={i} style={{ ...s, pointerEvents: "auto" }} tilt={tilt}>
            {c[k].body}
          </PlayCard>
        </div>
      ))}
      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6 }} className="absolute bottom-6 left-1/2 -translate-x-1/2 text-[12px] text-muted">
        ✦ {content.hero.playground?.note || "Everything here is live. Try it."}
      </motion.p>
    </div>
  );
}

/** A scrolling row of the same controls under the hero copy on smaller screens. */
export function PlayRow({ play, set, area }: { play: Play; set: (p: Partial<Play>) => void; area: RefObject<HTMLElement | null> }) {
  const c = useControls(play, set, area);
  // Shown only when the floating cards don't fit.
  const [show, setShow] = useState(true);
  useEffect(() => {
    const box = area.current;
    if (!box) return;
    const check = () => setShow(!box.querySelector("[data-play-float]"));
    check();
    const mo = new MutationObserver(check);
    mo.observe(box, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, [area]);
  if (!show) return null;
  const keys: (keyof typeof c)[] = ["theme", "mode", "pull", "hold", "density"];
  return (
    <div data-play-row className="mt-12">
      <p className="mb-3 text-[12px] text-muted">✦ {content.hero.playground?.note || "Everything here is live. Try it."}</p>
      <div className="-mx-5 flex snap-x gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none]">
        {keys.map((k) => (
          <div key={k} className="w-[184px] shrink-0 snap-start bg-card p-3 shadow-[inset_0_0_0_1px_var(--line-strong)]">
            <Head label={c[k].label} extra={"extra" in c[k] ? (c[k] as { extra: ReactNode }).extra : undefined} />
            {c[k].body}
          </div>
        ))}
      </div>
    </div>
  );
}

