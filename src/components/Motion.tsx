/* Shared motion pieces: dot-matrix title reveal, back-to-top button, edge blur, and a hook
   that gives touch screens the "active" states a mouse gets from hovering. */
import { ArrowUpIcon } from "@phosphor-icons/react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useScrollApi } from "../lib/scroll";

const ease = [0.16, 1, 0.3, 1] as const;

/** Headline whose letters switch on like pixels on a dot-matrix display, in a scattered order. */
export function DotTitle({ text, className = "", as = "h1", delay = 0 }: { text: string; className?: string; as?: "h1" | "h2"; delay?: number }) {
  const reduce = useReducedMotion();
  const Tag = as === "h1" ? motion.h1 : motion.h2;
  const words = text.split(" ");
  let n = 0;
  return (
    <Tag className={className} aria-label={text} initial="off" whileInView="on" viewport={{ once: true, amount: 0.4 }}>
      {words.map((w, wi) => (
        <span key={wi} className="inline-block whitespace-nowrap" aria-hidden="true">
          {[...w].map((ch, ci) => {
            const k = n++;
            // pseudo-random but stable order, so the word "boots up" rather than typing left to right
            const d = delay + ((k * 37) % 23) * 0.028;
            return (
              <motion.span
                key={ci}
                className="inline-block"
                variants={
                  reduce
                    ? { off: { opacity: 1 }, on: { opacity: 1 } }
                    : { off: { opacity: 0, filter: "blur(8px)" }, on: { opacity: [0, 1, 0.35, 1], filter: "blur(0px)", transition: { duration: 0.6, delay: d, times: [0, 0.4, 0.6, 1] } } }
                }
              >
                {ch}
              </motion.span>
            );
          })}
          {wi < words.length - 1 ? " " : ""}
        </span>
      ))}
    </Tag>
  );
}

/** Round button bottom right: shows how far down the page you are, and glides back to the top. */
export function BackToTop() {
  const { scrollYProgress, scrollY } = useScroll();
  const ring = useSpring(scrollYProgress, { stiffness: 200, damping: 30 });
  const [show, setShow] = useState(false);
  const api = useScrollApi();
  useMotionValueEvent(scrollY, "change", (v) => setShow(v > 700));
  return (
    <AnimatePresence>
      {show && (
        <motion.button
          type="button"
          aria-label="Back to top"
          onClick={() => api.to("top")}
          className="group fixed bottom-5 right-5 z-40 grid size-14 place-items-center rounded-full bg-paper-2/90 text-ink shadow-[0_10px_30px_-12px_rgba(0,0,0,0.5)] backdrop-blur-md transition-colors hover:bg-purple hover:text-purple-ink md:bottom-8 md:right-8"
          initial={{ opacity: 0, scale: 0.6, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.6, y: 20 }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
          whileTap={{ scale: 0.9 }}
        >
          <svg viewBox="0 0 56 56" className="absolute inset-0 size-14 -rotate-90" aria-hidden="true">
            <circle cx="28" cy="28" r="26" fill="none" stroke="var(--line)" strokeWidth="2" />
            <motion.circle cx="28" cy="28" r="26" fill="none" stroke="var(--purple)" strokeWidth="2" style={{ pathLength: ring }} />
          </svg>
          <ArrowUpIcon size={20} weight="bold" className="relative transition-transform duration-500 ease-out-expo group-hover:-translate-y-1" aria-hidden="true" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}

/** Soft progressive blur along the top and bottom edges of the screen, so content melts in and out while scrolling. */
export function EdgeBlur() {
  return (
    <>
      <div className="edge-blur edge-blur-top" aria-hidden="true" />
      <div className="edge-blur edge-blur-bottom" aria-hidden="true" />
    </>
  );
}

/** On touch screens, an element is "active" while it sits in the middle band of the screen. */
export function useCentered<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(hover: none)").matches) return;
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { rootMargin: "-40% 0px -40% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, on] as const;
}

/** Fade, lift and un-blur children one after another as they scroll in. */
export function Stagger({ children, className = "", gap = 0.08 }: { children: ReactNode[]; className?: string; gap?: number }) {
  return (
    <div className={className}>
      {children.map((c, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 30, filter: "blur(8px)" }}
          whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8, delay: i * gap, ease }}
        >
          {c}
        </motion.div>
      ))}
    </div>
  );
}

/** Wraps content in a hover group that also "hovers" on touch screens when centred. */
export function Centred({ children, className = "" }: { children: ReactNode; className?: string }) {
  const [ref, on] = useCentered<HTMLDivElement>();
  return (
    <div ref={ref} className={`group ${className}`} data-on={on || undefined}>
      {children}
    </div>
  );
}
