/* The Christmas touch: fairy lights under the header line, a hat on the hero badge, snow behind the
   hero and a greeting. All of it shows only between the two dates set in the admin (Site > Christmas). */
import { useEffect, useRef, useState } from "react";
import { useMotionValueEvent, useScroll } from "motion/react";
import { content } from "../content";

const day = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const set = content.christmas;
const today = day(new Date());
export const isChristmas = !!set?.enabled && (!set.from || today >= set.from) && (!set.until || today <= set.until);

const BULBS = ["#f2b632", "#d6334a", "#8b5cf6", "#2f9e64", "#f2b632"];
const SPAN = 132;

/** A wire of small bulbs hanging from the header's line. Fades out once the page is scrolled, so it never sits on the work. */
export function FairyLights() {
  const { scrollY } = useScroll();
  const [top, setTop] = useState(true);
  useMotionValueEvent(scrollY, "change", (y) => setTop(y < 60));
  if (!isChristmas) return null;
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 top-full flex h-9 justify-center overflow-hidden transition-opacity duration-500 ${top ? "" : "opacity-0"}`}>
      {Array.from({ length: 24 }, (_, s) => (
        <svg key={s} width={SPAN} height="36" viewBox={`0 0 ${SPAN} 36`} className="shrink-0 overflow-visible">
          <path d={`M0 0Q${SPAN / 2} 24 ${SPAN} 0`} fill="none" stroke="var(--muted)" strokeWidth="1.2" opacity="0.7" />
          {[0.17, 0.5, 0.83].map((t, b) => {
            const n = s * 3 + b;
            const color = BULBS[n % BULBS.length];
            return (
              <g key={t} transform={`translate(${t * SPAN} ${2 * (1 - t) * t * 24})`}>
                <rect x="-2" y="-1" width="4" height="4" fill="var(--muted)" />
                <g className="xmas-bulb" style={{ animationDelay: `${-((n * 7) % 12) * 0.35}s` }}>
                  <circle cy="8" r="9" fill={color} opacity="0.18" />
                  <path d="M0 3c3 0 4.200 2.400 4.200 5S1.800 14 0 14s-4.200-3.400-4.200-6S-3 3 0 3Z" fill={color} />
                </g>
              </g>
            );
          })}
        </svg>
      ))}
    </div>
  );
}

/** A hat resting on the top left corner of the hanging badge. */
export function BadgeHat() {
  if (!isChristmas) return null;
  return (
    <svg aria-hidden="true" viewBox="0 0 150 120" className="pointer-events-none absolute -left-9 top-[82px] z-10 w-[132px] -rotate-[24deg] drop-shadow-[0_10px_14px_rgb(0_0_0/0.35)]">
      <path d="M26 86C30 48 52 16 88 14c22-1 38 14 46 38-14-10-24-10-30-4 8 12 12 24 13 38Z" fill="#c8283f" />
      <path d="M104 48c8 12 12 24 13 38H92c4-14 6-26 12-38Z" fill="#9f1c31" />
      <rect x="14" y="78" width="114" height="26" rx="13" fill="#fff" />
      <path d="M22 97c22 6 76 6 98 0-3 4-7 7-13 7H33c-5 0-9-3-11-7Z" fill="#e3dcef" />
      <circle cx="134" cy="56" r="13" fill="#fff" />
      <path d="M123 63c5 6 16 7 22 0-2 5-6 7-11 7s-9-3-11-7Z" fill="#e3dcef" />
    </svg>
  );
}

/** Slow round flakes behind the hero, the same shape as the dots in the headline. Still when motion is reduced. */
export function Snow() {
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = cv.current;
    const ctx = c?.getContext("2d");
    if (!isChristmas || !c || !ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, raf = 0, last = 0, color = "";
    let flakes: { x: number; y: number; r: number; v: number; p: number; a: number }[] = [];
    const paint = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = color;
      for (const f of flakes) {
        ctx.globalAlpha = f.a;
        ctx.beginPath();
        ctx.arc(f.x + Math.sin(f.p) * 14, f.y, f.r, 0, 7);
        ctx.fill();
      }
    };
    const tint = () => { color = document.documentElement.dataset.theme === "light" ? "#8f6fd6" : "#ffffff"; if (still) paint(); };
    const size = () => {
      const r = c.getBoundingClientRect(), dpr = Math.min(1.5, window.devicePixelRatio || 1);
      w = r.width; h = r.height;
      c.width = w * dpr; c.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      flakes = Array.from({ length: Math.min(80, Math.round((w * h) / 16000)) }, () => ({
        x: Math.random() * w, y: Math.random() * h, r: 1.2 + Math.random() * 2.4, v: 14 + Math.random() * 26, p: Math.random() * 6, a: 0.15 + Math.random() * 0.4,
      }));
      paint();
    };
    const step = (t: number) => {
      const d = Math.min(0.05, (t - last) / 1000);
      last = t;
      for (const f of flakes) {
        f.y += f.v * d;
        f.p += d * 0.7;
        if (f.y > h + 6) { f.y = -6; f.x = Math.random() * w; }
      }
      paint();
      raf = requestAnimationFrame(step);
    };
    tint();
    const ro = new ResizeObserver(size);
    ro.observe(c);
    const mo = new MutationObserver(tint);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting && !still) { last = performance.now(); raf = requestAnimationFrame(step); }
    });
    io.observe(c);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); mo.disconnect(); io.disconnect(); };
  }, []);
  return isChristmas ? <canvas ref={cv} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" /> : null;
}

/** The greeting above the headline. */
export const greeting = isChristmas ? set?.message : "";
