import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { BascoLogo } from "./Brand";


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
