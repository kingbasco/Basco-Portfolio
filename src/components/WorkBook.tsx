/* The Works page as a book you flip through.
   - Each page holds up to six works, laid out around one large piece that moves to a new corner every page.
   - Turning a page swings the sheet on its spine (a slide on phones, a fade with reduced motion).
   - The dial underneath has one notch per work, grouped by page: hover to peek, drag to tune, click to go. */
import { ArrowLeftIcon, ArrowRightIcon } from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type TouchEvent } from "react";
import { Link } from "react-router-dom";
import { asset } from "../content";
import { tick } from "../lib/tick";
import type { Project } from "../types";
import { Centred } from "./Motion";
import { Poster } from "./Poster";

const ease = [0.16, 1, 0.3, 1] as const;
const PER_PAGE = 6;

/** Split a list into pages of at most six, as evenly as possible, so the last page is never a lonely leftover. */
export function paginate(list: Project[]): Project[][] {
  const count = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const small = Math.floor(list.length / count);
  const extra = list.length % count;
  const pages: Project[][] = [];
  let at = 0;
  for (let i = 0; i < count; i++) {
    const n = small + (i < extra ? 1 : 0);
    pages.push(list.slice(at, at + n));
    at += n;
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

function Tile({ p, className }: { p: Project; className: string }) {
  return (
    <Centred className={`h-full ${className}`}>
      <Link
        to={`/work/${p.slug}`}
        data-cursor="View"
        draggable={false}
        className="flex h-full flex-col bg-paper-2 p-3 transition-colors duration-500 ease-out-expo group-hover:bg-purple"
      >
        <div className="relative aspect-[1.89] overflow-hidden md:min-h-0 md:flex-1">
          <div className="absolute inset-0 transition-transform duration-[1200ms] ease-out-expo group-hover:scale-[1.04]">
            <Poster title={p.title} kind={p.kind} palette={p.palette} shape={p.shape} cover={p.cover} size="peek" />
          </div>
        </div>
        <h3 className="truncate px-1 pb-1 pt-4 font-display text-[17px] font-medium transition-colors duration-500 group-hover:text-purple-ink" title={p.title}>
          {p.title}
        </h3>
      </Link>
    </Centred>
  );
}

function Sheet({ list, page }: { list: Project[]; page: number }) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-flow-row-dense md:grid-cols-6 md:gap-5">
      {list.map((p, i) => (
        <Tile key={p.slug} p={p} className={place(list.length, i, page)} />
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

/* ---------- the dial ---------- */

function Dial({ pages, page, narrow, onPage }: { pages: Project[][]; page: number; narrow: boolean; onPage: (n: number) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState<number | null>(null);
  const dragging = useRef(false);
  // one notch per work, or one per page where there is no room for that
  const notches = useMemo(
    () => (narrow ? pages.map((l, pg) => ({ pg, p: l[0], first: true })) : pages.flatMap((l, pg) => l.map((p, i) => ({ pg, p, first: i === 0 })))),
    [pages, narrow],
  );
  useEffect(() => setAt(null), [notches]);
  const over = at === null ? null : notches[at];

  const read = (e: PointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    return Math.max(0, Math.min(notches.length - 1, Math.floor(((e.clientX - r.left) / r.width) * notches.length)));
  };
  const move = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" && !dragging.current) return;
    const i = read(e);
    if (i === at) return;
    if (at !== null) tick(notches[i].pg !== notches[at].pg);
    setAt(i);
  };
  const down = (e: PointerEvent) => {
    dragging.current = true;
    box.current!.setPointerCapture(e.pointerId);
    setAt(read(e));
  };
  const up = (e: PointerEvent) => {
    if (!dragging.current) return;
    dragging.current = false;
    onPage(notches[read(e)].pg);
    if (e.pointerType !== "mouse") setAt(null);
  };
  const drop = () => {
    dragging.current = false;
    setAt(null);
  };
  const key = (e: KeyboardEvent) => {
    const to = ({ ArrowLeft: page - 1, ArrowDown: page - 1, ArrowRight: page + 1, ArrowUp: page + 1, Home: 0, End: pages.length - 1 } as Record<string, number>)[e.key];
    if (to === undefined) return;
    e.preventDefault();
    onPage(to);
  };

  const left = at === null ? 0 : ((at + 0.5) / notches.length) * 100;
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
      onPointerCancel={drop}
      onPointerLeave={() => !dragging.current && setAt(null)}
      className="relative flex h-14 min-w-0 flex-1 cursor-ew-resize touch-pan-y select-none items-end"
    >
      {notches.map((n, i) => {
        const here = n.pg === page;
        const near = at === null ? 0 : Math.max(0, 1 - Math.abs(i - at) / 7);
        const h = Math.max(n.first ? 0.46 : 0.26, here ? 0.62 : 0, near * near);
        return (
          <span key={i} className="flex h-full flex-1 items-end justify-center" aria-hidden="true">
            <span
              className={`h-full w-[2px] origin-bottom transition-[transform,background-color] duration-300 ease-out-expo ${here || i === at ? "bg-purple" : "bg-ink/35"}`}
              style={{ transform: `scaleY(${h})` }}
            />
          </span>
        );
      })}
      <AnimatePresence>
        {over && (
          <motion.div
            className="work-peek pointer-events-none absolute bottom-full mb-4 w-[220px] md:w-[260px]"
            style={{ left: `clamp(${narrow ? 40 : 130}px, ${left}%, calc(100% - ${narrow ? 40 : 130}px))`, x: "-50%" }}
            initial={{ opacity: 0, y: 14, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.3, ease }}
            aria-hidden="true"
          >
            <div className="bg-ink p-2 text-paper shadow-[0_24px_50px_-20px_rgba(0,0,0,0.6)]">
              <img
                src={asset(`og/${over.p.slug}.jpg`)}
                onError={(e) => { if (over.p.cover) e.currentTarget.src = asset(over.p.cover); }}
                alt=""
                className="aspect-[1.89] w-full bg-ink object-cover"
              />
              <p className="truncate px-1 pt-2 font-display text-[14px] font-medium">{narrow ? `${over.p.title} and more` : over.p.title}</p>
              <p className="px-1 pb-1 text-[12px] opacity-75">Page {over.pg + 1}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------- the book ---------- */

const turn = {
  // forward: the old sheet swings off to the left and shows the next one lying underneath
  // back: the previous sheet swings in from the left and lands on top
  enter: ({ dir, mode }: Turn) =>
    mode === "fade" ? { opacity: 0 } : mode === "slide" ? { x: dir > 0 ? "106%" : "-106%", opacity: 1 } : dir > 0 ? { rotateY: 0, scale: 0.97, zIndex: 1 } : { rotateY: -105, scale: 1, zIndex: 3 },
  rest: ({ mode }: Turn) =>
    mode === "fade" ? { opacity: 1 } : mode === "slide" ? { x: "0%", opacity: 1 } : { rotateY: 0, scale: 1, zIndex: 2 },
  exit: ({ dir, mode }: Turn) =>
    mode === "fade" ? { opacity: 0 } : mode === "slide" ? { x: dir > 0 ? "-106%" : "106%", opacity: 1 } : dir > 0 ? { rotateY: -105, scale: 1, zIndex: 3 } : { rotateY: 0, scale: 0.97, zIndex: 1 },
};
interface Turn { dir: number; mode: "flip" | "slide" | "fade" }

export function WorkBook({ list, group, page: asked, onPage }: { list: Project[]; group: string; page: number; onPage: (n: number) => void }) {
  const pages = useMemo(() => paginate(list), [list]);
  const page = Math.max(0, Math.min(pages.length - 1, asked));
  const narrow = useNarrow();
  const reduce = useReducedMotion();

  // direction comes from what was showing before, so the browser's back button turns pages back too
  const shown = useRef({ page, group, dir: 1 });
  if (shown.current.page !== page || shown.current.group !== group)
    shown.current = { page, group, dir: shown.current.group === group && page < shown.current.page ? -1 : 1 };
  const how: Turn = { dir: shown.current.dir, mode: reduce ? "fade" : narrow ? "slide" : "flip" };

  const go = (n: number) => {
    if (n < 0 || n >= pages.length || n === page) return;
    tick(true);
    onPage(n);
  };

  const touch = useRef<{ x: number; y: number } | null>(null);
  const start = (e: TouchEvent) => { touch.current = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; };
  const end = (e: TouchEvent) => {
    if (!touch.current) return;
    const dx = e.changedTouches[0].clientX - touch.current.x, dy = e.changedTouches[0].clientY - touch.current.y;
    touch.current = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 2) go(page + (dx < 0 ? 1 : -1));
  };

  const arrow = "grid size-12 shrink-0 place-items-center bg-paper-2 transition-colors duration-300 hover:bg-purple hover:text-purple-ink active:scale-[0.96] disabled:pointer-events-none disabled:opacity-35";
  return (
    <div>
      <div className="relative" style={{ perspective: 2600, perspectiveOrigin: "50% 420px" }} onTouchStart={start} onTouchEnd={end}>
        <AnimatePresence initial={false} mode="popLayout" custom={how}>
          <motion.div
            key={`${group}-${page}`}
            custom={how}
            variants={turn}
            initial="enter"
            animate="rest"
            exit="exit"
            transition={{ duration: how.mode === "flip" ? 0.95 : 0.55, ease: how.mode === "flip" ? [0.6, 0.05, 0.2, 1] : ease }}
            className="relative bg-paper [backface-visibility:hidden]"
            style={{ transformOrigin: "0% 50%" }}
          >
            <Sheet list={pages[page]} page={page} />
          </motion.div>
        </AnimatePresence>
      </div>

      {pages.length > 1 && (
        <nav aria-label="Pages of works" className="work-pager sticky bottom-0 z-30 mt-6 flex items-center gap-3 border-t border-line bg-paper py-4 md:gap-6">
          <button type="button" className={arrow} aria-label="Previous page" disabled={page === 0} onClick={() => go(page - 1)}><ArrowLeftIcon size={20} aria-hidden="true" /></button>
          <p className="flex shrink-0 items-baseline gap-2" aria-live="polite">
            <span className="sr-only">Page {page + 1} of {pages.length}</span>
            <span className="dot w-[2ch] text-[34px] leading-none md:text-[44px]" aria-hidden="true">{String(page + 1).padStart(2, "0")}</span>
            <span className="text-[13px] text-muted max-md:hidden" aria-hidden="true">of {pages.length}</span>
          </p>
          <Dial pages={pages} page={page} narrow={narrow} onPage={go} />
          <button type="button" className={arrow} aria-label="Next page" disabled={page === pages.length - 1} onClick={() => go(page + 1)}><ArrowRightIcon size={20} aria-hidden="true" /></button>
        </nav>
      )}
    </div>
  );
}
