import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { useEffect, useState } from "react";
import { site } from "../content";
import { Magnetic } from "./Cursor";
import { BascoLogo } from "./Brand";

const asset = (p: string) => `${import.meta.env.BASE_URL}${p}`;

/** First-load moment: the wordmark counts up, then the curtain lifts. */
export function Loader({ onDone }: { onDone: () => void }) {
  const [n, setN] = useState(0);
  const [gone, setGone] = useState(false);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dur = reduce ? 1 : 1100;
    const t0 = performance.now();
    let f = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / dur);
      setN(Math.round((1 - (1 - k) ** 3) * 100));
      if (k < 1) f = requestAnimationFrame(tick);
      else setTimeout(() => { setGone(true); onDone(); }, 120);
    };
    f = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(f);
  }, [onDone]);

  return (
    <motion.div
      aria-hidden="true"
      className="fixed inset-0 z-[100] flex flex-col justify-between bg-purple p-[max(5vw,18px)] text-purple-ink"
      initial={{ clipPath: "inset(0 0 0% 0)" }}
      animate={{ clipPath: gone ? "inset(0 0 100% 0)" : "inset(0 0 0% 0)" }}
      transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
      style={{ pointerEvents: gone ? "none" : "auto" }}
    >
      <BascoLogo mono className="h-8 w-auto self-start text-purple-ink" />
      <p className="display text-[clamp(80px,22vw,320px)] tabular-nums">{n}</p>
    </motion.div>
  );
}

const links = [
  { id: "work", label: "Work" },
  { id: "reels", label: "Motion" },
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
];

export function Nav() {
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const [logo, setLogo] = useState(true);
  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setHidden(y > 500 && y > prev);
    setSolid(y > 24);
  });

  return (
    <motion.header
      className="fixed inset-x-0 top-0 z-50 flex items-center justify-between gap-4 px-[max(5vw,18px)] py-3"
      animate={{ y: hidden ? "-110%" : "0%" }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
    >
      <a href="#top" className="flex items-center gap-2.5" aria-label={`${site.alias}, back to top`}>
        {logo && <img src={asset("logo.svg")} alt="" className="h-9 w-auto" onError={() => setLogo(false)} />}
        <span className="display-md text-[22px]">basco<span className="text-purple">.</span></span>
      </a>
      <nav
        aria-label="Main"
        className={`hidden gap-1 rounded-full p-1.5 transition-colors duration-300 md:flex ${solid ? "bg-card/85 shadow-[0_0_0_1px_var(--line)] backdrop-blur-xl" : "bg-transparent"}`}
      >
        {links.map((l) => (
          <a key={l.id} href={`#${l.id}`} className="rounded-full px-4 py-2 text-[15px] font-medium transition-colors hover:bg-ink hover:text-paper">
            {l.label}
          </a>
        ))}
      </nav>
      <Magnetic>
        <a href="#contact" className="pill pill-ink min-h-11 text-[15px]">Get in touch</a>
      </Magnetic>
    </motion.header>
  );
}

export function Footer() {
  return (
    <footer className="band flex flex-wrap items-center justify-between gap-4 bg-ink py-7 text-[15px] text-paper">
      <span>© 2026 {site.name}. Basco Creative.</span>
      <a href="#top" className="underline-offset-4 hover:underline">Back to top</a>
    </footer>
  );
}
