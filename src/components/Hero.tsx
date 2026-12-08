import { PlayIcon, SparkleIcon } from "@phosphor-icons/react";
import { AnimatePresence, motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { pillars, projects, site } from "../content";
import { Magnetic } from "./Cursor";

const ease = [0.16, 1, 0.3, 1] as const;
const lines = ["I design.", "I build.", "I create."];

export function Hero({ ready, onPlayReel }: { ready: boolean; onPlayReel: () => void }) {
  return (
    <section id="top" className="band relative flex flex-col gap-10 pb-12 pt-28 md:pt-32 lg:min-h-[100dvh] lg:justify-between">
      <motion.div
        className="flex flex-wrap items-center justify-between gap-3"
        initial={{ opacity: 0, y: 14 }}
        animate={ready ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.9, delay: 0.45, ease }}
      >
        <span className="inline-flex items-center gap-2.5 rounded-full bg-card px-4 py-2 text-sm font-medium shadow-[0_0_0_1px_var(--line)]">
          <span className="relative flex size-2.5" aria-hidden="true">
            <span className="absolute inset-0 animate-ping rounded-full bg-emerald-500/60" />
            <span className="relative size-2.5 rounded-full bg-emerald-500" />
          </span>
          {site.availability}
        </span>
        <span className="text-[15px] text-muted">{site.name}, based in Nigeria</span>
      </motion.div>

      <h1 className="display text-[clamp(52px,10.4vw,184px)]" aria-label="I design. I build. I create.">
        {lines.map((l, i) => (
          <span key={l} className="-mb-[0.1em] block overflow-hidden pb-[0.14em]">
            <motion.span
              className={`block ${i === 2 ? "text-purple" : ""}`}
              initial={{ y: "110%" }}
              animate={ready ? { y: "0%" } : {}}
              transition={{ duration: 1.1, delay: 0.08 * i, ease }}
            >
              {l}
            </motion.span>
          </span>
        ))}
      </h1>

      <ReelCard ready={ready} onPlay={onPlayReel} />

      <motion.div
        className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6"
        initial={{ opacity: 0, y: 18 }}
        animate={ready ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.9, delay: 0.55, ease }}
      >
        <p className="max-w-[44ch] text-[clamp(17px,1.4vw,20px)] text-muted">
          Product designer and creative technologist. I design interfaces, build them in code, and make the motion that launches them.
        </p>
        <div className="flex flex-wrap gap-3">
          <Magnetic><a href="#work" className="pill pill-ink">See the work</a></Magnetic>
          <Magnetic><a href="#contact" className="pill pill-line">Get in touch</a></Magnetic>
        </div>
      </motion.div>

    </section>
  );
}

const reelWords = ["Design", "Build", "Create", "Motion"];
const reelColours = ["var(--ink)", "var(--purple)", "#FFD43B", "#47126B"];

/** The tilted showreel card. Cycles words like a real reel; plays the showreel when clicked. */
function ReelCard({ ready, onPlay }: { ready: boolean; onPlay: () => void }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((v) => (v + 1) % reelWords.length), 1800);
    return () => clearInterval(t);
  }, []);
  return (
    <motion.button
      type="button"
      onClick={onPlay}
      data-cursor="Play"
      aria-label="Play showreel"
      className="group relative z-10 -mt-24 w-[118px] self-end sm:w-[150px] md:absolute md:right-[max(5vw,18px)] md:mt-0 rounded-[28px] bg-card p-2 pb-3 text-left shadow-[0_40px_80px_-30px_rgb(40_14_90/0.45),0_0_0_1px_var(--line)] md:top-[200px] lg:top-[24%] md:w-[clamp(170px,15vw,230px)]"
      initial={{ opacity: 0, rotate: 10, y: 40 }}
      animate={ready ? { opacity: 1, rotate: 6, y: 0 } : {}}
      whileHover={{ rotate: 0, scale: 1.04 }}
      transition={{ type: "spring", stiffness: 140, damping: 16, delay: ready ? 0 : 0.7 }}
    >
      <span className="relative block aspect-[9/14] overflow-hidden rounded-[20px]" style={{ background: reelColours[i] }}>
        <AnimatePresence mode="popLayout">
          <motion.span
            key={i}
            className="display absolute inset-0 grid place-items-center text-[clamp(20px,2vw,30px)]"
            style={{ color: i === 2 ? "#16121D" : "#F3F1F6" }}
            initial={{ y: "60%", opacity: 0 }}
            animate={{ y: "0%", opacity: 1 }}
            exit={{ y: "-60%", opacity: 0 }}
            transition={{ duration: 0.6, ease }}
          >
            {reelWords[i]}
          </motion.span>
        </AnimatePresence>
        <span className="absolute inset-x-3 bottom-3 h-[3px] overflow-hidden rounded bg-white/25">
          <motion.span
            key={i}
            className="block h-full origin-left bg-white"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.8, ease: "linear" }}
          />
        </span>
      </span>
      <span className="mt-2.5 flex items-center justify-center gap-2 text-[13px] font-semibold">
        <span className="grid size-6 place-items-center rounded-full bg-purple text-purple-ink transition-transform group-hover:scale-110">
          <PlayIcon weight="fill" size={11} />
        </span>
        Showreel 2026
      </span>
    </motion.button>
  );
}

const disciplines = ["Product design", "UI/UX", "Branding", "Front-end", "Vibe coding", "Motion", "Video editing", "Creative direction"];

export function Marquee() {
  const row = (
    <span className="flex shrink-0 items-center gap-8 pr-8">
      {disciplines.map((d) => (
        <span key={d} className="flex items-center gap-8">
          {d}
          <SparkleIcon weight="fill" className="text-purple" size="0.7em" aria-hidden="true" />
        </span>
      ))}
    </span>
  );
  return (
    <div className="-rotate-[1.5deg] scale-[1.03] overflow-hidden bg-ink py-5 text-paper" aria-hidden="true">
      <div className="display-md flex w-max animate-[marquee_34s_linear_infinite] whitespace-nowrap text-[clamp(22px,3vw,40px)]">
        {row}
        {row}
      </div>
    </div>
  );
}

function Word({ word, i, n, progress }: { word: string; i: number; n: number; progress: MotionValue<number> }) {
  const opacity = useTransform(progress, [i / n, (i + 1) / n], [0.14, 1]);
  return <motion.span style={{ opacity }}>{word} </motion.span>;
}

const statement =
  "I have worked on both sides of the screen: the shopper choosing a shirt and the team keeping its sizes in stock, the learner submitting work and the staff reviewing it.";

/** Words light up as you read down the page. */
export function Statement() {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const words = statement.split(" ");
  return (
    <section className="band py-[clamp(96px,13vw,190px)]">
      <p ref={ref} className="display-md mx-auto max-w-[1180px] text-[clamp(26px,3.7vw,56px)] leading-[1.14]">
        {words.map((w, i) => <Word key={i} word={w} i={i} n={words.length} progress={scrollYProgress} />)}
      </p>
    </section>
  );
}

/** Design / Build / Create as one interactive block instead of three identical cards. */
export function Pillars({ onOpen }: { onOpen: (slug: string) => void }) {
  const [active, setActive] = useState(0);
  const p = pillars[active];
  return (
    <section className="band pb-[clamp(80px,10vw,150px)]" aria-label="What I do">
      <div role="tablist" aria-label="What I do" className="flex flex-col gap-1 md:flex-row md:flex-wrap md:gap-x-6">
        {pillars.map((x, i) => (
          <button
            key={x.name}
            role="tab"
            id={`tab-${x.name}`}
            aria-selected={i === active}
            aria-controls="pillar-panel"
            onClick={() => setActive(i)}
            onPointerEnter={() => setActive(i)}
            className={`display text-left text-[clamp(48px,6.6vw,118px)] transition-colors duration-500 ${i === active ? "text-ink" : "text-ink/15 hover:text-ink/40"}`}
          >
            {x.name}
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={p.name}
          id="pillar-panel"
          role="tabpanel"
          aria-labelledby={`tab-${p.name}`}
          className="mt-8 grid gap-8 rounded-[28px] bg-card p-[clamp(24px,4vw,48px)] shadow-[0_0_0_1px_var(--line)] md:grid-cols-[1.1fr_1fr]"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.45, ease }}
        >
          <div>
            <p className="display-md text-[clamp(24px,2.6vw,38px)]">{p.line}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {p.skills.map((s) => <span key={s} className="tag">{s}</span>)}
            </div>
          </div>
          <div>
            <p className="mb-3 text-[15px] text-muted">Where to see it</p>
            <ul className="grid gap-2">
              {p.projects.map((slug) => {
                const pr = projects.find((q) => q.slug === slug)!;
                return (
                  <li key={slug}>
                    <button
                      onClick={() => onOpen(slug)}
                      className="group flex w-full items-center justify-between gap-4 rounded-2xl bg-paper px-5 py-4 text-left transition-colors hover:bg-purple hover:text-purple-ink"
                    >
                      <span className="display-md text-lg">{pr.title}</span>
                      <span className="text-sm opacity-70">{pr.kind}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
