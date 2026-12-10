import { ArrowLeftIcon, ArrowRightIcon, PlayIcon } from "@phosphor-icons/react";
import { motion } from "motion/react";
import { useRef } from "react";
import { reels } from "../content";
import type { Reel } from "../types";
import { asset } from "../content";


export function ReelFace({ reel, big = false }: { reel: Reel; big?: boolean }) {
  const { bg, ink, accent } = reel.palette;
  if (reel.poster) {
    return (
      <div className="relative size-full overflow-hidden bg-black">
        <img src={asset(reel.poster)} alt="" className="size-full object-cover" loading="lazy" />
      </div>
    );
  }
  return (
    <div className="relative size-full overflow-hidden" style={{ background: bg, color: ink }}>
      <span className="absolute -right-[18%] -top-[8%] aspect-square w-[70%] rounded-full" style={{ background: accent }} />
      <div className="absolute inset-x-[9%] bottom-[9%]">
        <p className={`display ${big ? "text-[clamp(34px,5vh,60px)]" : "text-[clamp(26px,2.4vw,34px)]"}`}>{reel.title}</p>
        <p className="mt-3 text-sm font-medium opacity-80">{reel.line}</p>
      </div>
    </div>
  );
}

/** Drag-to-discover strip of vertical reels. Native scroll-snap, mouse drag, arrows and keys. */
export function Reels({ onPlay }: { onPlay: (r: Reel) => void }) {
  const strip = useRef<HTMLDivElement>(null);
  const drag = useRef({ down: false, x: 0, left: 0, moved: 0 });

  const step = (dir: number) => {
    const el = strip.current;
    if (!el) return;
    const w = el.querySelector("button")?.getBoundingClientRect().width ?? 280;
    el.scrollBy({ left: dir * (w + 20), behavior: "smooth" });
  };

  return (
    <section id="reels" className="overflow-hidden bg-ink py-[clamp(90px,11vw,160px)] text-paper">
      <div className="band mb-10 flex flex-wrap items-end justify-between gap-6">
        <h2 className="display text-[clamp(44px,8vw,128px)]">Motion</h2>
        <div className="flex gap-2">
          <button type="button" onClick={() => step(-1)} aria-label="Previous reel" className="grid size-12 place-items-center rounded-full shadow-[inset_0_0_0_1.5px_currentColor] transition-colors hover:bg-paper hover:text-ink">
            <ArrowLeftIcon size={20} />
          </button>
          <button type="button" onClick={() => step(1)} aria-label="Next reel" className="grid size-12 place-items-center rounded-full shadow-[inset_0_0_0_1.5px_currentColor] transition-colors hover:bg-paper hover:text-ink">
            <ArrowRightIcon size={20} />
          </button>
        </div>
      </div>

      <div
        ref={strip}
        tabIndex={0}
        aria-label="Reels, scroll sideways"
        className="flex cursor-grab snap-x snap-mandatory gap-5 overflow-x-auto px-[max(5vw,18px)] pb-4 [scrollbar-width:none] active:cursor-grabbing [&::-webkit-scrollbar]:hidden"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
          if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
        }}
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse") return;
          drag.current = { down: true, x: e.clientX, left: strip.current!.scrollLeft, moved: 0 };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d.down) return;
          const dx = e.clientX - d.x;
          d.moved = Math.max(d.moved, Math.abs(dx));
          if (d.moved > 5) strip.current!.style.scrollSnapType = "none";
          strip.current!.scrollLeft = d.left - dx;
        }}
        onPointerUp={() => {
          drag.current.down = false;
          strip.current!.style.scrollSnapType = "";
        }}
        onPointerLeave={() => {
          drag.current.down = false;
          strip.current!.style.scrollSnapType = "";
        }}
        onClickCapture={(e) => {
          if (drag.current.moved > 5) { e.preventDefault(); e.stopPropagation(); drag.current.moved = 0; }
        }}
      >
        {reels.map((r) => (
          <motion.button
            key={r.title}
            type="button"
            onClick={() => onPlay(r)}
            data-cursor="Play"
            className="group w-[clamp(220px,24vw,300px)] shrink-0 snap-start text-left"
            whileHover={{ y: -8, rotate: -1.2 }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
          >
            <span className="relative block aspect-[9/16] overflow-hidden rounded-[24px]">
              {r.video ? (
                <video src={asset(r.video)} poster={r.poster ? asset(r.poster) : undefined} muted loop playsInline className="size-full object-cover"
                  onMouseEnter={(e) => void e.currentTarget.play().catch(() => {})}
                  onMouseLeave={(e) => e.currentTarget.pause()} />
              ) : (
                <ReelFace reel={r} />
              )}
              <span className="absolute right-4 top-4 grid size-12 place-items-center rounded-full bg-white/90 text-[#16121D] transition-transform duration-300 group-hover:scale-110">
                <PlayIcon weight="fill" size={18} aria-hidden="true" />
              </span>
            </span>
            <span className="mt-4 block text-[17px] font-semibold">{r.client}</span>
          </motion.button>
        ))}
      </div>
    </section>
  );
}
