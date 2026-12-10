/* "What I do": three panels that expand on hover, focus or tap. Each one runs a small live scene
   of the work itself: a wireframe assembling under a cursor, code typing itself, an edit timeline playing. */
import { ArrowUpRightIcon, CursorIcon } from "@phosphor-icons/react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { content, pillars, projects } from "../content";
import { SectionHead } from "./Noir";

const ease = [0.16, 1, 0.3, 1] as const;

/* ---- Design: a wireframe draws itself, the cursor clicks the call to action ---- */
function DesignScene({ play }: { play: boolean }) {
  const loop = play ? { repeat: Infinity, repeatDelay: 1.2 } : {};
  const draw = (delay: number) => ({
    initial: { pathLength: 0, opacity: 0 },
    animate: play ? { pathLength: [0, 1, 1, 1], opacity: [0, 1, 1, 0] } : { pathLength: 1, opacity: 1 },
    transition: { duration: 5, times: [0, 0.18, 0.9, 1], delay, ease: "easeInOut" as const, ...loop },
  });
  return (
    <div className="relative size-full">
      <svg viewBox="0 0 320 220" className="size-full" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <motion.rect x="10" y="10" width="300" height="200" rx="6" {...draw(0)} />
        <motion.path d="M10 36 H310" {...draw(0.15)} />
        <motion.rect x="26" y="54" width="120" height="70" rx="4" {...draw(0.3)} />
        <motion.path d="M162 60 H290 M162 76 H270 M162 92 H250" {...draw(0.45)} />
        <motion.rect x="26" y="140" width="80" height="50" rx="4" {...draw(0.6)} />
        <motion.rect x="120" y="140" width="80" height="50" rx="4" {...draw(0.7)} />
        <motion.rect x="214" y="140" width="80" height="50" rx="4" {...draw(0.8)} />
        <motion.rect
          x="162" y="104" width="70" height="22" rx="11"
          fill="currentColor"
          initial={{ fillOpacity: 0, opacity: 0 }}
          animate={play ? { fillOpacity: [0, 0, 1, 1, 0], opacity: [0, 1, 1, 1, 0] } : { fillOpacity: 1, opacity: 1 }}
          transition={{ duration: 5, times: [0, 0.2, 0.56, 0.9, 1], delay: 0.9, ...loop }}
        />
      </svg>
      <motion.span
        className="absolute left-0 top-0"
        initial={{ left: "20%", top: "80%" }}
        animate={play ? { left: ["20%", "55%", "64%", "64%", "20%"], top: ["80%", "60%", "51%", "51%", "80%"], scale: [1, 1, 1, 0.8, 1] } : { left: "64%", top: "51%" }}
        transition={{ duration: 5, times: [0, 0.3, 0.5, 0.54, 1], ease: "easeInOut", ...loop }}
        aria-hidden="true"
      >
        <CursorIcon size={26} weight="fill" />
      </motion.span>
    </div>
  );
}

/* ---- Build: code types itself, then the build passes ---- */
const code = [
  "export function Checkout() {",
  "  const cart = useCart();",
  "  return (",
  "    <Sheet title=\"Your bag\">",
  "      <Items list={cart.items} />",
  "      <Pay total={cart.total} />",
  "    </Sheet>",
  "  );",
  "}",
];
const full = code.join("\n");

function BuildScene({ play }: { play: boolean }) {
  const [n, setN] = useState(play ? 0 : full.length);
  useEffect(() => {
    if (!play) { setN(full.length); return; }
    setN(0);
    let i = 0;
    const id = window.setInterval(() => {
      i += 2;
      if (i > full.length + 90) i = 0; // hold the finished code, then start over
      setN(Math.min(i, full.length));
    }, 34);
    return () => window.clearInterval(id);
  }, [play]);
  const done = n >= full.length;
  return (
    <div className="flex size-full flex-col">
      <div className="flex items-center gap-1.5 pb-3" aria-hidden="true">
        <span className="size-2.5 rounded-full bg-current opacity-40" />
        <span className="size-2.5 rounded-full bg-current opacity-40" />
        <span className="size-2.5 rounded-full bg-current opacity-40" />
        <span className="ml-3 font-mono text-[11px] opacity-60">Checkout.tsx</span>
      </div>
      <pre className="flex-1 overflow-hidden whitespace-pre font-mono text-[clamp(10px,0.9vw,13px)] leading-[1.7]" aria-hidden="true">
        {full.slice(0, n)}
        <span className="inline-block h-[1.1em] w-[0.55em] translate-y-[0.2em] animate-pulse bg-current" />
      </pre>
      <motion.span
        className="mt-3 inline-flex w-fit items-center gap-2 border border-current px-3 py-1.5 font-mono text-[11px] uppercase"
        animate={{ opacity: done ? 1 : 0.25 }}
        transition={{ duration: 0.3 }}
        aria-hidden="true"
      >
        <span className="size-1.5 rounded-full bg-current" />
        {done ? "Build passed · deployed" : "Building"}
      </motion.span>
    </div>
  );
}

/* ---- Create: an edit timeline with clips, a live waveform and a moving playhead ---- */
const bars = Array.from({ length: 36 }, (_, i) => 0.25 + 0.75 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)));

function CreateScene({ play }: { play: boolean }) {
  const clips = [
    [0, 28], [30, 22], [54, 30], [86, 14],
  ];
  return (
    <div className="flex size-full flex-col justify-center gap-3" aria-hidden="true">
      <div className="relative">
        {/* video track */}
        <div className="relative h-12">
          {clips.map(([l, w], i) => (
            <span key={i} className="absolute inset-y-0 border border-current" style={{ left: `${l}%`, width: `${w}%`, background: `color-mix(in srgb, currentColor ${10 + i * 6}%, transparent)` }} />
          ))}
        </div>
        {/* captions track */}
        <div className="relative mt-2 h-5">
          {[[4, 18], [34, 14], [58, 20], [88, 9]].map(([l, w], i) => (
            <span key={i} className="absolute inset-y-0 bg-current opacity-40" style={{ left: `${l}%`, width: `${w}%` }} />
          ))}
        </div>
        {/* audio waveform */}
        <div className="mt-3 flex h-16 items-center gap-[3px]">
          {bars.map((h, i) => (
            <motion.span
              key={i}
              className="w-full origin-center bg-current"
              style={{ height: `${h * 100}%` }}
              animate={play ? { scaleY: [1, 0.35 + ((i * 7) % 10) / 14, 1] } : { scaleY: 1 }}
              transition={play ? { duration: 0.9 + (i % 5) * 0.12, repeat: Infinity, ease: "easeInOut" } : {}}
            />
          ))}
        </div>
        {/* playhead */}
        <motion.span
          className="absolute -top-3 bottom-0 w-0.5 bg-current"
          initial={{ left: "0%" }}
          animate={play ? { left: ["0%", "100%"] } : { left: "62%" }}
          transition={play ? { duration: 6, repeat: Infinity, ease: "linear" } : {}}
        >
          <span className="absolute -left-[5px] -top-1 size-3 rotate-45 bg-current" />
        </motion.span>
      </div>
      <div className="flex justify-between font-mono text-[11px] opacity-60">
        <span>00:00</span><span>00:15</span><span>00:30</span>
      </div>
    </div>
  );
}

const scenes = [DesignScene, BuildScene, CreateScene];

export function WhatIDo({ onOpen }: { onOpen: (slug: string) => void }) {
  const [active, setActive] = useState(0);
  const wrap = useRef<HTMLDivElement>(null);
  const inView = useInView(wrap, { amount: 0.25 });
  const reduce = useReducedMotion();

  return (
    <section id="what-i-do" className="frame">
      <div className="rule band py-[120px]">
        <SectionHead title={content.whatIDo.title} />
        <div ref={wrap} role="tablist" aria-label="What I do" className="flex flex-col gap-2 lg:h-[620px] lg:flex-row">
          {pillars.map((p, i) => {
            const on = i === active;
            const Scene = scenes[i % scenes.length];
            return (
              <div
                key={p.name}
                onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
                className={`relative flex min-w-0 flex-col overflow-hidden transition-[flex-grow,background-color,color] duration-700 ease-out-expo ${
                  on ? "bg-purple text-purple-ink lg:grow-[3.2]" : "bg-card text-ink lg:grow"
                } lg:basis-0`}
              >
                <button
                  type="button"
                  role="tab"
                  id={`tab-${p.name}`}
                  aria-selected={on}
                  aria-controls={`panel-${p.name}`}
                  onClick={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  className="flex w-full items-start justify-between gap-4 p-[clamp(20px,2.4vw,36px)] text-left"
                >
                  <span>
                    <span className={`block font-mono text-[13px] transition-opacity ${on ? "opacity-70" : "opacity-50"}`}>0{i + 1}</span>
                    <span className={`mt-2 block font-display text-[clamp(36px,3.4vw,52px)] font-semibold leading-none tracking-tight transition-opacity duration-500 ${on ? "" : "opacity-40"}`}>
                      {p.name}
                    </span>
                  </span>
                  <ArrowUpRightIcon size={22} className={`mt-1 shrink-0 transition-transform duration-700 ease-out-expo ${on ? "rotate-90" : ""}`} aria-hidden="true" />
                </button>

                {/* collapsed hint on desktop */}
                <span className={`absolute bottom-[clamp(20px,2.4vw,36px)] left-[clamp(20px,2.4vw,36px)] hidden pr-6 font-mono text-[13px] text-muted transition-opacity duration-300 lg:block ${on ? "opacity-0" : "opacity-100"}`} aria-hidden="true">
                  {p.skills.length} skills · {p.projects.length} projects
                </span>

                <AnimatePresence initial={false}>
                  {on && (
                    <motion.div
                      id={`panel-${p.name}`}
                      role="tabpanel"
                      aria-labelledby={`tab-${p.name}`}
                      className="flex min-h-0 flex-1 flex-col lg:min-w-[560px]"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.55, ease }}
                    >
                      <div className="grid flex-1 gap-6 px-[clamp(20px,2.4vw,36px)] pb-[clamp(20px,2.4vw,36px)] md:grid-cols-[1fr_1.1fr]">
                        <div className="flex flex-col justify-between gap-6">
                          <p className="font-display text-[clamp(20px,1.7vw,26px)] font-medium leading-snug">{p.line}</p>
                          <ul className="flex flex-wrap gap-2">
                            {p.skills.map((s) => (
                              <li key={s} className="border border-current/30 px-3 py-1.5 font-mono text-[12px]">{s}</li>
                            ))}
                          </ul>
                          <ul className="grid">
                            {p.projects.map((slug) => {
                              const pr = projects.find((q) => q.slug === slug);
                              if (!pr) return null;
                              return (
                                <li key={slug}>
                                  <button
                                    type="button"
                                    onClick={() => onOpen(slug)}
                                    data-peek={slug}
                                    className="group/l flex w-full items-center justify-between gap-4 border-t border-current/25 py-3 text-left"
                                  >
                                    <span className="font-display text-lg font-medium">{pr.title}</span>
                                    <ArrowUpRightIcon size={16} className="transition-transform duration-500 ease-out-expo group-hover/l:rotate-45" aria-hidden="true" />
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                        <div className="min-h-[220px] border border-current/25 p-5">
                          <Scene play={inView && !reduce} />
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
