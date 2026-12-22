import Lenis from "lenis";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";

interface ScrollApi {
  /** smooth-scroll to a section id, or to the top */
  to: (id: string) => void;
  /** pause page scrolling while an overlay is open */
  lock: (locked: boolean) => void;
  /** jump to the top instantly (used on page changes) */
  top: () => void;
  /** jump to a pixel position instantly, or glide there */
  toY: (y: number, smooth?: boolean) => void;
}

const Ctx = createContext<ScrollApi>({ to: () => {}, lock: () => {}, top: () => {}, toY: () => {} });
export const useScrollApi = () => useContext(Ctx);

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function ScrollProvider({ children }: { children: ReactNode }) {
  const lenis = useRef<Lenis | null>(null);
  const [api] = useState<ScrollApi>(() => ({
    to: (id) => {
      const el = id === "top" ? document.body : document.getElementById(id);
      if (!el) return;
      if (lenis.current) lenis.current.scrollTo(el, { offset: id === "top" ? 0 : -72, duration: 1.4 });
      else el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
    },
    top: () => {
      if (lenis.current) lenis.current.scrollTo(0, { immediate: true, force: true });
      else window.scrollTo(0, 0);
    },
    toY: (y, smooth) => {
      if (lenis.current) lenis.current.scrollTo(y, smooth ? { duration: 0.9 } : { immediate: true, force: true });
      else window.scrollTo(0, y);
    },
    lock: (locked) => {
      document.documentElement.style.overflow = locked ? "hidden" : "";
      if (lenis.current) locked ? lenis.current.stop() : lenis.current.start();
    },
  }));

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const l = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.current = l;
    let frame = 0;
    const raf = (t: number) => {
      l.raf(t);
      frame = requestAnimationFrame(raf);
    };
    frame = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(frame);
      l.destroy();
      lenis.current = null;
    };
  }, []);

  // In-page anchors (#work, #contact) glide instead of jumping. Project links (#work-*) are left to the router.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute("href")!.slice(1);
      if (!id || id.startsWith("work-")) return;
      if (id !== "top" && !document.getElementById(id)) return;
      e.preventDefault();
      api.to(id);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [api]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

/** Reads the project slug from #work-<slug>. Plain hashes keep the site working on GitHub Pages without a router. */
export function useProjectRoute() {
  const read = () => (location.hash.startsWith("#work-") ? location.hash.slice(6) : null);
  const [slug, setSlug] = useState<string | null>(read);
  const openedHere = useRef(false);
  useEffect(() => {
    const onHash = () => setSlug(read());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  return {
    slug,
    open: (s: string) => {
      openedHere.current = true;
      location.hash = `work-${s}`;
    },
    swap: (s: string) => {
      history.replaceState(null, "", `#work-${s}`);
      setSlug(s);
    },
    close: () => {
      if (openedHere.current) {
        openedHere.current = false;
        history.back();
      } else {
        history.replaceState(null, "", location.pathname + location.search);
        setSlug(null);
      }
    },
  };
}
