/* The Works page as one long strip you scroll sideways, a page at a time.
   - Each page holds up to six works, laid out around one large piece that moves to a new corner every page.
   - Scroll it with the arrows, a swipe, a trackpad, a mouse drag, or the ruler underneath.
   - The ruler has one notch per work. The lit notches slide along with the strip; drag them to scrub through it. */
import { ArrowLeftIcon, ArrowRightIcon } from "@phosphor-icons/react";
import { animate, AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent, type WheelEvent } from "react";
import { Link } from "react-router-dom";
import { asset } from "../content";
import { tick } from "../lib/tick";
import type { Project } from "../types";
import { Centred } from "./Motion";
import { Poster } from "./Poster";

const ease = [0.16, 1, 0.3, 1] as const;
const PER_PAGE = 6;

/** Deal the works out over pages of at most six.
    Works named in `first` lead, in that order. The rest follow, mixed so that works from the same
    client are spread over the whole strip and only share a page when there are more of them than pages. */
export function dealPages(list: Project[], first: string[]): Project[][] {
  const count = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const small = Math.floor(list.length / count);
  const extra = list.length % count;
  const front = first.map((slug) => list.find((p) => p.slug === slug)).filter((p): p is Project => !!p);
  const others = list.filter((p) => !front.includes(p));
  // works that still have no cover go last
  const left = [...new Set([...front, ...others.filter((p) => p.cover), ...others.filter((p) => !p.cover)])];

  const client = (p: Project) => p.family || p.slug;
  const tally = (of: (p: Project) => string) => {
    const m = new Map<string, number>();
    for (const p of list) m.set(of(p), (m.get(of(p)) ?? 0) + 1);
    return m;
  };
  const perClient = tally(client), perGroup = tally((p) => p.category);
  const usedClient = new Map<string, number>(), usedGroup = new Map<string, number>();

  const pages: Project[][] = [];
  for (let n = 0; n < count; n++) {
    const size = small + (n < extra ? 1 : 0);
    const page: Project[] = [];
    const cap = (p: Project) => Math.ceil(perClient.get(client(p))! / count);
    const onPage = (p: Project) => page.filter((q) => client(q) === client(p)).length;
    const roomy = (p: Project) => onPage(p) < cap(p);
    const unseen = (p: Project) => perClient.get(client(p))! - (usedClient.get(client(p)) ?? 0);
    // so many left that they no longer fit on the pages after this one
    const due = (p: Project) => roomy(p) && unseen(p) > cap(p) * (count - n - 1);
    // an even share so far, for the client and for the kind of work
    const paced = (p: Project) =>
      roomy(p) &&
      (usedClient.get(client(p)) ?? 0) < Math.max(1, Math.round(((n + 1) * perClient.get(client(p))!) / count)) &&
      (usedGroup.get(p.category) ?? 0) < Math.ceil(((n + 1) * perGroup.get(p.category)!) / count);
    while (page.length < size) {
      const pick =
        left.find(due) ??
        left.find((p) => front.includes(p) && roomy(p)) ??
        left.find(paced) ??
        left.find((p) => onPage(p) === 0) ??
        left.find(roomy) ??
        left[0];
      left.splice(left.indexOf(pick), 1);
      page.push(pick);
      usedClient.set(client(pick), (usedClient.get(client(pick)) ?? 0) + 1);
      usedGroup.set(pick.category, (usedGroup.get(pick.category) ?? 0) + 1);
    }
    // two from one client on a page: keep them at opposite ends of the layout
    const pair = page.filter((p) => onPage(p) === 2).slice(0, 2);
    if (pair.length === 2 && client(pair[0]) === client(pair[1]) && page.length > 3) {
      const rest = page.filter((p) => !pair.includes(p));
      page.splice(0, page.length, rest[0], pair[0], ...rest.slice(1), pair[1]);
    }
    pages.push(page);
  }
  return pages;
}

/* Where each work sits on a six-column, desktop-only grid. The large piece is always the first work. */
const BIG = "md:col-span-4 md:row-span-2";
const S = "md:col-span-2";
const CORNERS = [
  "md:col-start-1 md:row-start-1", // top left
  "md:col-start-3 md:row-start-2", // bottom right
  "md:col-start-3 md:row-start-1", // top right
  "md:col-start-1 md:row-start-2", // bottom left
];
function place(n: number, i: number, page: number): string {
  if (n === 6) return i === 0 ? `${BIG} ${CORNERS[page % 4]}` : S;
  if (n === 5) return i < 2 ? "md:col-span-3" : S;
  if (n === 4 || n === 2) return "md:col-span-3";
  if (n === 3) return i === 0 ? `${BIG} ${page % 2 ? CORNERS[2] : CORNERS[0]}` : S;
  return "md:col-span-6";
}

function Tile({ p, className, big, near }: { p: Project; className: string; big: boolean; near: boolean }) {
  const cover = p.cover ? asset(p.cover) : "";
  return (
    <Centred className={`h-full ${className}`}>
      <Link
        to={`/work/${p.slug}`}
        data-cursor="View"
        draggable={false}
        className="flex h-full flex-col bg-paper-2 p-3 transition-colors duration-500 ease-out-expo group-hover:bg-purple"
      >
        <div className="relative aspect-[1.89] overflow-hidden md:min-h-0 md:flex-1" style={{ background: p.palette.bg }}>
          <div className="absolute inset-0 transition-transform duration-[1200ms] ease-out-expo group-hover:scale-[1.04]">
            {cover ? (
              // small tiles use the light 1200 px share image, so scrubbing through the strip stays quick
              <img
                src={big ? cover : asset(`og/${p.slug}.jpg`)}
                onError={(e) => { if (!e.currentTarget.src.endsWith(cover)) e.currentTarget.src = cover; }}
                alt={`${p.title} cover`}
                loading={near ? "eager" : "lazy"}
                decoding="async"
                draggable={false}
                className="size-full object-cover"
              />
            ) : (
              <Poster title={p.title} kind={p.kind} palette={p.palette} shape={p.shape} size="peek" />
            )}
          </div>
        </div>
        <h3 className="truncate px-1 pb-1 pt-4 font-display text-[17px] font-medium transition-colors duration-500 group-hover:text-purple-ink" title={p.title}>
          {p.title}
        </h3>
      </Link>
    </Centred>
  );
}

function Sheet({ list, page, near }: { list: Project[]; page: number; near: boolean }) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-flow-row-dense md:grid-cols-6 md:gap-5">
      {list.map((p, i) => (
        <Tile key={p.slug} p={p} className={place(list.length, i, page)} big={i === 0} near={near} />
      ))}
    </div>
  );
}

function useNarrow() {
  const q = "(max-width: 767px)";
  const [narrow, set] = useState(() => window.matchMedia(q).matches);
  useEffect(() => {
    const m = window.matchMedia(q);
    const on = () => set(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return narrow;
}

/* ---------- the ruler ---------- */

interface RulerProps {
  pages: Project[][];
  page: number;
  /** where the strip is right now, in pages: 2.5 is halfway between the third and the fourth */
  at: number;
  narrow: boolean;
  onPage: (n: number) => void;
  onScrub: (at: number) => void;
}

function Ruler({ pages, page, at, narrow, onPage, onScrub }: RulerProps) {
  const box = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [held, setHeld] = useState(false);
  // one notch per work, or three per page where there is no room for that
  const notches = useMemo(
    () => pages.flatMap((l, pg) => (narrow ? [0, 1, 2].slice(0, pages.length > 12 ? 2 : 3).map((i) => ({ pg, p: l[0], first: i === 0 })) : l.map((p, i) => ({ pg, p, first: i === 0 })))),
    [pages, narrow],
  );
  // the lit notches: as many as the page has, starting wherever the strip has got to
  const starts = useMemo(() => pages.map((_, pg) => notches.findIndex((n) => n.pg === pg)), [pages, notches]);
  const low = Math.max(0, Math.min(pages.length - 1, Math.floor(at)));
  const size = (starts[low + 1] ?? notches.length) - starts[low];
  const from = Math.round(starts[low] + (at - low) * size);

  const lastFrom = useRef(from);
  useEffect(() => {
    if (lastFrom.current === from) return;
    lastFrom.current = from;
    tick(starts.includes(from));
  }, [from, starts]);

  const share = (e: PointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    return Math.max(0, Math.min(0.9999, (e.clientX - r.left) / r.width));
  };
  const scrub = (e: PointerEvent) => onScrub(Math.max(0, Math.min(pages.length - 1, share(e) * pages.length - 0.5)));
  const move = (e: PointerEvent) => {
    if (held) scrub(e);
    else if (e.pointerType === "mouse") setHover(Math.floor(share(e) * notches.length));
  };
  const down = (e: PointerEvent) => {
    box.current!.setPointerCapture(e.pointerId);
    setHeld(true);
    setHover(null);
    scrub(e);
  };
  const up = (e: PointerEvent) => {
    if (!held) return;
    setHeld(false);
    onPage(notches[Math.floor(share(e) * notches.length)].pg);
  };
  const key = (e: KeyboardEvent) => {
    const to = ({ ArrowLeft: page - 1, ArrowDown: page - 1, ArrowRight: page + 1, ArrowUp: page + 1, Home: 0, End: pages.length - 1 } as Record<string, number>)[e.key];
    if (to === undefined) return;
    e.preventDefault();
    onPage(to);
  };

  const over = hover === null ? null : notches[hover];
  const left = hover === null ? 0 : ((hover + 0.5) / notches.length) * 100;
  return (
    <div
      ref={box}
      role="slider"
      tabIndex={0}
      aria-label="Page of works"
      aria-valuemin={1}
      aria-valuemax={pages.length}
      aria-valuenow={page + 1}
      aria-valuetext={`Page ${page + 1} of ${pages.length}`}
      onKeyDown={key}
      onPointerMove={move}
      onPointerDown={down}
      onPointerUp={up}
      onPointerCancel={() => { if (held) onPage(page); setHeld(false); }}
      onPointerLeave={() => setHover(null)}
      className={`relative flex h-14 min-w-0 flex-1 touch-none select-none items-end ${held ? "cursor-grabbing" : "cursor-grab"}`}
    >
      {notches.map((n, i) => {
        const lit = i >= from && i < from + size;
        const near = hover === null ? 0 : Math.max(0, 1 - Math.abs(i - hover) / 7);
        const h = Math.max(n.first ? 0.46 : 0.26, lit ? (held ? 0.92 : 0.66) : 0, near * near);
        return (
          <span key={i} className="flex h-full flex-1 items-end justify-center" aria-hidden="true">
            <span
              className={`h-full w-[2px] origin-bottom transition-[transform,background-color] duration-200 ease-out-expo ${lit || i === hover ? "bg-purple" : "bg-ink/35"}`}
              style={{ transform: `scaleY(${h})` }}
            />
          </span>
        );
      })}
      <AnimatePresence>
        {over && (
          <motion.div
            className="pointer-events-none absolute bottom-full mb-4 w-[260px]"
            style={{ left: `clamp(130px, ${left}%, calc(100% - 130px))`, x: "-50%" }}
            initial={{ opacity: 0, y: 14, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.3, ease }}
            aria-hidden="true"
          >
            <div className="bg-ink p-2 text-paper shadow-[0_24px_50px_-20px_rgba(0,0,0,0.6)]">
              <img
                src={asset(`og/${over.p.slug}.jpg`)}
                onError={(e) => { const c = over.p.cover && asset(over.p.cover); if (c && !e.currentTarget.src.endsWith(c)) e.currentTarget.src = c; }}
                alt=""
                className="aspect-[1.89] w-full bg-ink object-cover"
              />
              <p className="truncate px-1 pt-2 font-display text-[14px] font-medium">{over.p.title}</p>
              <p className="px-1 pb-1 text-[12px] opacity-75">Page {over.pg + 1}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------- the strip ---------- */

interface BookProps {
  list: Project[];
  /** slugs of the strongest works, shown first */
  first: string[];
  /** page to open on */
  start: number;
  /** the strip has settled on a page */
  onSettle: (n: number) => void;
  /** a page was picked with the arrows or the ruler */
  onPick: () => void;
}

/** Remount with a new `key` when the list changes. */
export function WorkBook({ list, first, start, onSettle, onPick }: BookProps) {
  const pages = useMemo(() => dealPages(list, first), [list, first]);
  const last = pages.length - 1;
  const [at, setAt] = useState(() => Math.max(0, Math.min(last, start)));
  const page = Math.round(at);
  const narrow = useNarrow();
  const reduce = useReducedMotion();
  const strip = useRef<HTMLDivElement>(null);
  const run = useRef<ReturnType<typeof animate> | null>(null);
  const goal = useRef(page);

  // follow the strip however it is being moved
  const { scrollX } = useScroll({ container: strip });
  useMotionValueEvent(scrollX, "change", (x) => {
    const w = strip.current?.clientWidth;
    if (w) setAt(Math.max(0, Math.min(last, x / w)));
  });

  // open on the asked page, and hold the page when the window is resized
  const held = useRef(page);
  held.current = page;
  useLayoutEffect(() => {
    const el = strip.current!;
    let w = 0;
    const ro = new ResizeObserver(() => {
      if (el.clientWidth === w) return;
      w = el.clientWidth;
      run.current?.stop();
      el.scrollLeft = held.current * w;
    });
    el.scrollLeft = held.current * el.clientWidth;
    ro.observe(el);
    return () => { ro.disconnect(); run.current?.stop(); };
  }, []);

  const settle = useRef(onSettle);
  settle.current = onSettle;
  const told = useRef(page);
  useEffect(() => {
    if (told.current === page) return;
    const t = setTimeout(() => { told.current = page; settle.current(page); }, 220);
    return () => clearTimeout(t);
  }, [page]);

  /** Let go of any running glide and give snapping back to the browser. */
  const free = useCallback(() => {
    run.current?.stop();
    run.current = null;
    if (strip.current) strip.current.style.scrollSnapType = "";
    goal.current = held.current;
  }, []);
  /** Glide to a position given in pages. `loose` keeps snapping off, for scrubbing. */
  const glide = (to: number, duration: number, loose = false) => {
    const el = strip.current!;
    run.current?.stop();
    el.style.scrollSnapType = "none";
    const done = () => { run.current = null; if (!loose) el.style.scrollSnapType = ""; };
    if (reduce) { el.scrollLeft = to * el.clientWidth; done(); return; }
    run.current = animate(el.scrollLeft, to * el.clientWidth, { duration, ease: loose ? "easeOut" : ease, onUpdate: (x) => { el.scrollLeft = x; }, onComplete: done });
  };
  const go = (n: number) => {
    const to = Math.max(0, Math.min(last, n));
    goal.current = to;
    glide(to, Math.min(1.5, 0.85 + Math.abs(to - at) * 0.06));
    onPick();
  };
  // quick repeated presses add up instead of being lost mid-glide
  const step = (d: number) => go((run.current ? goal.current : page) + d);

  // drag the strip itself with a mouse; touch and trackpads scroll it natively
  const grab = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const swallow = useRef(false);
  const down = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") { free(); return; }
    swallow.current = false;
    if (e.button === 0) grab.current = { x: e.clientX, left: strip.current!.scrollLeft, moved: false };
  };
  const move = (e: PointerEvent) => {
    const g = grab.current, el = strip.current!;
    if (!g) return;
    const dx = e.clientX - g.x;
    if (!g.moved) {
      if (Math.abs(dx) < 6) return;
      free();
      g.moved = true;
      g.left = el.scrollLeft + dx;
      el.style.scrollSnapType = "none";
      el.setPointerCapture(e.pointerId);
    }
    el.scrollLeft = g.left - dx;
  };
  const release = (e: PointerEvent) => {
    const g = grab.current;
    grab.current = null;
    if (!g?.moved) return;
    swallow.current = true;
    const from = Math.round(g.left / strip.current!.clientWidth), dx = e.clientX - g.x;
    const to = Math.abs(dx) > 70 ? from - Math.sign(dx) : from;
    glide(Math.max(0, Math.min(last, to)), 0.8);
  };
  // sideways wheel or trackpad: scroll freely, then settle on the page it was heading for.
  // Browser snapping alone pulls small wheel steps back to where they started.
  const spin = useRef<{ from: number; timer: number } | null>(null);
  const wheel = (e: WheelEvent) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    const el = strip.current!;
    if (!spin.current) {
      free();
      spin.current = { from: el.scrollLeft / el.clientWidth, timer: 0 };
      el.style.scrollSnapType = "none";
    }
    clearTimeout(spin.current.timer);
    spin.current.timer = window.setTimeout(() => {
      const from = spin.current!.from, now = el.scrollLeft / el.clientWidth;
      spin.current = null;
      const to = now > from ? Math.ceil(now - 0.12) : Math.floor(now + 0.12);
      glide(Math.max(0, Math.min(last, to)), 0.7);
    }, 130);
  };
  useEffect(() => () => clearTimeout(spin.current?.timer), []);
  const click = (e: MouseEvent) => {
    if (!swallow.current) return;
    swallow.current = false;
    e.preventDefault();
    e.stopPropagation();
  };

  const arrow = "grid size-12 shrink-0 place-items-center bg-paper-2 transition-colors duration-300 hover:bg-purple hover:text-purple-ink active:scale-[0.96] disabled:pointer-events-none disabled:opacity-35";
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
      <div
        ref={strip}
        data-lenis-prevent-horizontal
        className="work-strip relative flex snap-x snap-mandatory items-start overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={release}
        onPointerCancel={release}
        onWheel={wheel}
        onDragStart={(e) => e.preventDefault()}
        onClickCapture={click}
      >
        {pages.map((l, i) => (
          <section key={i} aria-label={`Page ${i + 1} of ${pages.length}`} inert={i !== page} className="work-leaf w-full shrink-0 snap-start snap-always">
            <Sheet list={l} page={i} near={Math.abs(i - page) <= 1} />
          </section>
        ))}
      </div>

      {pages.length > 1 && (
        <nav aria-label="Pages of works" className="work-pager sticky bottom-0 z-30 mt-6 flex items-center gap-3 border-t border-line bg-paper py-4 md:gap-6">
          <button type="button" className={arrow} aria-label="Previous page" disabled={page === 0} onClick={() => step(-1)}><ArrowLeftIcon size={20} aria-hidden="true" /></button>
          <p className="flex shrink-0 items-baseline gap-2" aria-live="polite">
            <span className="sr-only">Page {page + 1} of {pages.length}</span>
            <span className="dot w-[2ch] text-[34px] leading-none md:text-[44px]" aria-hidden="true">{String(page + 1).padStart(2, "0")}</span>
            <span className="text-[13px] text-muted max-md:hidden" aria-hidden="true">of {pages.length}</span>
          </p>
          <Ruler pages={pages} page={page} at={at} narrow={narrow} onPage={go} onScrub={(to) => glide(to, 0.35, true)} />
          <button type="button" className={arrow} aria-label="Next page" disabled={page === last} onClick={() => step(1)}><ArrowRightIcon size={20} aria-hidden="true" /></button>
        </nav>
      )}
    </motion.div>
  );
}
