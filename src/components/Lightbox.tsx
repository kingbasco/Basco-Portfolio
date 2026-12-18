import { AnimatePresence, motion, type PanInfo } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowLeftIcon, ArrowRightIcon, XIcon } from "@phosphor-icons/react";
import { useScrollApi } from "../lib/scroll";

export interface LightboxItem {
  src: string;
  alt: string;
  /** a full-length page screenshot: shown at full width and scrolled vertically */
  page?: boolean;
}

const ease = [0.22, 1, 0.36, 1] as const;

/* Full-screen image viewer: click to open, swipe or use the arrows / keyboard to move between images. */
export function Lightbox({ items, index, onIndex, onClose }: { items: LightboxItem[]; index: number; onIndex: (i: number) => void; onClose: () => void }) {
  const scroll = useScrollApi();
  const [dir, setDir] = useState(0);
  const closeRef = useRef<HTMLButtonElement>(null);
  const thumbs = useRef<HTMLDivElement>(null);
  const count = items.length;
  const item = items[index];

  const go = (step: number) => {
    if (count < 2) return;
    setDir(step);
    onIndex((index + step + count) % count);
  };

  useEffect(() => {
    const back = document.activeElement as HTMLElement | null;
    scroll.lock(true);
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      scroll.lock(false);
      back?.focus?.({ preventScroll: true });
    };
  }, [scroll]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // keep the active thumbnail in view and warm up the neighbours
  useEffect(() => {
    thumbs.current?.querySelector<HTMLElement>(`[data-i="${index}"]`)?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
    for (const k of [index + 1, index - 1]) {
      const n = items[(k + count) % count];
      if (n) new Image().src = n.src;
    }
  }, [index, items, count]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const swipe = info.offset.x + info.velocity.x * 0.2;
    if (swipe < -70) go(1);
    else if (swipe > 70) go(-1);
  };

  if (!item) return null;

  return createPortal(
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Image viewer"
      className="fixed inset-0 z-[90] flex flex-col bg-[#0d0d0d]/95 text-[#f6f4fa] backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3, ease }}
    >
      <div className="flex items-center gap-4 px-4 py-3 md:px-6">
        <span className="font-mono text-[12px] tabular-nums tracking-[0.04em] text-white/60">
          {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
        </span>
        <p className="min-w-0 flex-1 truncate font-display text-[14px] text-white/80">{item.alt}</p>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close viewer"
          className="grid size-11 shrink-0 place-items-center bg-white/10 transition hover:bg-purple focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple"
        >
          <XIcon size={20} />
        </button>
      </div>

      <div className="relative min-h-0 flex-1 overflow-hidden">
        <AnimatePresence initial={false} custom={dir} mode="popLayout">
          <motion.div
            key={index}
            custom={dir}
            className="absolute inset-0 flex justify-center [touch-action:pan-y_pinch-zoom]"
            variants={{
              enter: (d: number) => ({ x: d >= 0 ? "60%" : "-60%", opacity: 0 }),
              center: { x: 0, opacity: 1 },
              exit: (d: number) => ({ x: d >= 0 ? "-60%" : "60%", opacity: 0 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.45, ease }}
            drag={count > 1 ? "x" : false}
            dragDirectionLock
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.35}
            onDragEnd={onDragEnd}
          >
            {item.page ? (
              <div data-lenis-prevent className="h-full w-full max-w-[1200px] overflow-y-auto overscroll-contain px-2 md:px-20">
                <img src={item.src} alt={item.alt} draggable={false} className="block w-full select-none" />
              </div>
            ) : (
              <div className="flex size-full items-center justify-center p-2 md:px-20 md:py-6">
                <img src={item.src} alt={item.alt} draggable={false} className="max-h-full max-w-full select-none object-contain" />
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 hidden size-12 -translate-y-1/2 place-items-center bg-white/10 transition hover:bg-purple md:grid"
            >
              <ArrowLeftIcon size={20} />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next image"
              className="absolute right-3 top-1/2 hidden size-12 -translate-y-1/2 place-items-center bg-white/10 transition hover:bg-purple md:grid"
            >
              <ArrowRightIcon size={20} />
            </button>
          </>
        )}
      </div>

      {count > 1 && (
        <div className="px-4 pb-4 pt-3 md:px-6">
          <div ref={thumbs} data-lenis-prevent className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
            {items.map((t, i) => (
              <button
                key={t.src + i}
                type="button"
                data-i={i}
                onClick={() => {
                  setDir(i > index ? 1 : -1);
                  onIndex(i);
                }}
                aria-label={`Show image ${i + 1}`}
                aria-current={i === index}
                className={`h-12 w-[72px] shrink-0 overflow-hidden outline outline-2 -outline-offset-2 transition md:h-14 md:w-[88px] ${i === index ? "opacity-100 outline-purple" : "opacity-45 outline-transparent hover:opacity-80"}`}
              >
                <img src={t.src} alt="" loading="lazy" className="size-full object-cover object-top" />
              </button>
            ))}
          </div>
          <p className="mt-2 text-center text-[11px] uppercase tracking-[0.06em] text-white/40 md:hidden">Swipe left or right</p>
        </div>
      )}
    </motion.div>,
    document.body,
  );
}
