import { ArrowUpRightIcon, CopyIcon, PlayIcon } from "@phosphor-icons/react";
import { AnimatePresence, motion, useMotionValue, useSpring, useVelocity, useTransform } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";
import { projects } from "../content";
import { prefersReducedMotion } from "../lib/scroll";
import { Poster } from "./Poster";

const canHover = () =>
  typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches && !prefersReducedMotion();

/**
 * A follower ring that grows into a label over [data-cursor] targets,
 * and a project preview that trails the pointer over [data-peek] rows.
 * The system cursor stays visible: this adds to it, never replaces it.
 */
export function Cursor() {
  const [enabled] = useState(canHover);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const rx = useSpring(x, { stiffness: 520, damping: 40, mass: 0.6 });
  const ry = useSpring(y, { stiffness: 520, damping: 40, mass: 0.6 });
  const px = useSpring(x, { stiffness: 160, damping: 22 });
  const py = useSpring(y, { stiffness: 160, damping: 22 });
  const vx = useVelocity(px);
  const tilt = useTransform(vx, [-1600, 1600], [-14, 14], { clamp: true });
  const [label, setLabel] = useState<string | null>(null);
  const [hover, setHover] = useState(false);
  const [peek, setPeek] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      setVisible(true);
    };
    const over = (e: PointerEvent) => {
      const t = e.target as HTMLElement;
      const lab = t.closest<HTMLElement>("[data-cursor]");
      setLabel(lab?.dataset.cursor ?? null);
      setHover(!lab && !!t.closest("a, button"));
      setPeek(t.closest<HTMLElement>("[data-peek]")?.dataset.peek ?? null);
    };
    const leave = () => setVisible(false);
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerover", over);
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerover", over);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;
  const p = peek ? projects.find((q) => q.slug === peek) : undefined;
  const size = label ? 64 : hover ? 44 : 24;

  return (
    <>
      <AnimatePresence>
        {p && (
          <motion.div
            key="peek"
            className="pointer-events-none fixed left-0 top-0 z-40 aspect-[4/3] w-[320px] overflow-hidden rounded-3xl shadow-[0_30px_60px_-24px_rgb(40_14_90/0.45)]"
            style={{ x: px, y: py, rotate: tilt, translateX: "-50%", translateY: "-58%" }}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
          >
            <Poster key={p.slug} title={p.title} palette={p.palette} shape={p.shape} cover={p.cover} size="peek" />
          </motion.div>
        )}
      </AnimatePresence>
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[60] grid place-items-center rounded-full"
        style={{ x: rx, y: ry, translateX: "-50%", translateY: "-50%" }}
        animate={{
          width: size,
          height: size,
          opacity: visible && !p ? 1 : 0,
          backgroundColor: label ? "rgba(13,13,13,0.82)" : "rgba(13,13,13,0)",
          borderWidth: label ? 0 : 1.5,
        }}
        transition={{ type: "spring", stiffness: 380, damping: 30 }}
      >
        <span className="pointer-events-none absolute inset-0 rounded-full border-[1.5px] border-purple" style={{ opacity: label ? 0 : 1 }} />
        <AnimatePresence>
          {label && (
            <motion.span
              key={label}
              className="text-[#ebe6f3]"
              initial={{ opacity: 0, scale: 0.4, rotate: -45 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.4 }}
              transition={{ type: "spring", stiffness: 400, damping: 24 }}
            >
              {label === "Play" ? <PlayIcon size={22} weight="fill" /> : label === "Copy" ? <CopyIcon size={22} /> : <ArrowUpRightIcon size={24} />}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>
    </>
  );
}

/** Pulls its child gently toward the pointer. */
export function Magnetic({ children, strength = 0.3 }: { children: ReactNode; strength?: number }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 200, damping: 15 });
  const sy = useSpring(y, { stiffness: 200, damping: 15 });
  const [on] = useState(canHover);
  return (
    <motion.span
      className="inline-flex"
      style={{ x: sx, y: sy }}
      onPointerMove={(e) => {
        if (!on) return;
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * strength);
        y.set((e.clientY - r.top - r.height / 2) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.span>
  );
}
