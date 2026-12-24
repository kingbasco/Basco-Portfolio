/* Page-level routes:
   Home, Works, a page per project, About, Blog, a page per post, Contact. */
import { ArrowUpRightIcon, CheckIcon, LinkSimpleIcon, AsteriskIcon, ArrowsOutIcon } from "@phosphor-icons/react";
import { Lightbox, type LightboxItem } from "./components/Lightbox";
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { BtnInner, Roll, WaveLines } from "./components/fx";
import { Poster } from "./components/Poster";
import {
  Approach,
  ClientStrip,
  Faq,
  MotionReels,
  NoirHero,
  NoirWork,
  Rise,
  SectionHead,
  Services,
  Stories,
  Timeline,
  Toolkit,
  resumeUrl,
} from "./components/Noir";
import { WhatIDo } from "./components/WhatIDo";
import { WorkBook } from "./components/WorkBook";
import { Centred, DotTitle, Stagger } from "./components/Motion";
import { sendMessage } from "./lib/contact";
import { useScrollApi } from "./lib/scroll";
import { asset, content, posts, projects, site } from "./content";
import type { GalleryImage, Post, Project, Reel } from "./types";
import { familyOf, nextWorks } from "./lib/family";

const ease = [0.16, 1, 0.3, 1] as const;
/* A post's cover: its own image, or the poster of the project it is linked to. */
const fallbackCover = { title: "", kind: "", palette: { bg: "#1d1430", ink: "#ebe6f3", accent: "#8b5cf6" }, shape: "circle" as const, cover: undefined as string | undefined };
const postCover = (post: Post) => {
  const p = projects.find((q) => q.slug === post.coverFrom) ?? fallbackCover;
  return { title: p.title, kind: p.kind, palette: p.palette, shape: p.shape, cover: post.cover || p.cover };
};

/* Keeps the tab title, description, canonical link and share tags in step with the page.
   The built HTML already has them for each URL (scripts/seo.mjs); this covers in-app navigation. */
function setMeta(attr: "name" | "property", key: string, value: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = value;
}
function useTitle(title: string, description?: string) {
  useEffect(() => {
    document.title = title;
    setMeta("property", "og:title", title);
    setMeta("name", "twitter:title", title);
    const url = `https://www.cyriladesegha.com${location.pathname === "/" ? "/" : location.pathname.replace(/\/$/, "")}`;
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement("link");
      link.rel = "canonical";
      document.head.appendChild(link);
    }
    link.href = url;
    setMeta("property", "og:url", url);
    if (description) {
      const d = description.replace(/\s+/g, " ").trim().slice(0, 158);
      setMeta("name", "description", d);
      setMeta("property", "og:description", d);
      setMeta("name", "twitter:description", d);
    }
  }, [title, description]);
}

/* ---------- shared: page title with wave lines and breadcrumb ---------- */

function PageTitle({ crumb, title, sub }: { crumb: { label: string; to?: string }[]; title: string; sub?: string }) {
  const sec = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: sec, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 140]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  return (
    <section ref={sec} className="frame pt-[136px] lg:pt-[92px]">
      <div className="relative flex min-h-[520px] flex-col items-center justify-center overflow-hidden px-6 text-center lg:min-h-[600px]">
        <WaveLines />
        <motion.div className="relative flex flex-col items-center" style={{ y, opacity: fade }}>
        <motion.nav aria-label="Breadcrumb" className="relative flex items-center gap-3" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }}>
          <Link to="/" className="transition-colors hover:text-purple"><Roll text="Home" className="roll-plain" /></Link>
          {crumb.map((c) => (
            <span key={c.label} className="flex items-center gap-3">
              <span className="font-display text-sm" aria-hidden="true">/</span>
              {c.to ? <Link to={c.to} className="transition-colors hover:text-purple">{c.label}</Link> : <span aria-current="page">{c.label}</span>}
            </span>
          ))}
        </motion.nav>
        <DotTitle text={title} className="dot relative mt-6 max-w-[18ch] text-[clamp(44px,5.6vw,76px)] leading-[1.1] text-balance" delay={0.15} />
        {sub && (
          <motion.p
            className="relative mt-5 max-w-[60ch]"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.1, ease }}
          >
            {sub}
          </motion.p>
        )}
        </motion.div>
      </div>
    </section>
  );
}

/* ---------- shared: filter chips ---------- */

function Filters<T extends string>({ options, value, onChange }: { options: T[]; value: T; onChange: (v: T) => void }) {
  return (
    <div role="tablist" aria-label="Filter" className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = o === value;
        return (
          <button
            key={o}
            role="tab"
            aria-selected={on}
            onClick={() => onChange(o)}
            className={`relative inline-flex min-h-12 items-center gap-2 overflow-hidden px-5 transition-colors duration-300 ${
              on ? "text-purple-ink" : "bg-paper-2 hover:bg-card hover:text-purple"
            }`}
          >
            {on && <motion.span layoutId={`chip-${options.join("")}`} className="absolute inset-0 bg-purple" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
            {on && <motion.span className="relative" initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }}><CheckIcon size={18} aria-hidden="true" /></motion.span>}
            <span className="relative">{o}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ---------- shared: project card (hover fills with the accent) ---------- */

function ProjectCard({ p }: { p: Project }) {
  return (
    <Centred>
    <Link to={`/work/${p.slug}`} data-cursor="View" className="block bg-paper-2 p-8 transition-colors duration-500 ease-out-expo group-hover:bg-purple">
      <div className="aspect-square overflow-hidden">
        <div className="size-full transition-transform duration-[1200ms] ease-out-expo group-hover:scale-[1.05]">
          <Poster title={p.title} kind={p.kind} palette={p.palette} shape={p.shape} cover={p.cover} />
        </div>
      </div>
      <div className="flex items-center justify-between gap-4 pt-6">
        <h3 className="h3 transition-colors duration-500 group-hover:text-purple-ink">{p.title}</h3>
        <p className="shrink-0 text-right font-display text-sm font-medium transition-colors duration-500 group-hover:text-purple-ink">/ {p.category}</p>
      </div>
    </Link>
    </Centred>
  );
}

const formIn = { off: { opacity: 0, y: 24 }, on: { opacity: 1, y: 0, transition: { duration: 0.6, ease } } };

/* ---------- Home ---------- */

export function HomePage({ ready, onPlayReel, onPlay }: { ready: boolean; onPlayReel: () => void; onPlay: (r: Reel) => void }) {
  const navigate = useNavigate();
  useTitle(site.pageTitle, site.seo?.description);
  return (
    <>
      <NoirHero ready={ready} onPlayReel={onPlayReel} />
      <ClientStrip />
      <WhatIDo onOpen={(s) => navigate(`/work/${s}`)} />
      <NoirWork onOpen={() => {}} limit={4} showMore={false} link={{ label: "All Work", href: "/work" }} />
      <Services />
      <Approach />
      <Toolkit />
      <Timeline />
      <Stories />
      <MotionReels onPlay={onPlay} />
      <Faq />
      <BlogTeaser />
    </>
  );
}

function BlogTeaser() {
  return (
    <section id="blog-teaser" className="frame">
      <div className="rule band py-[120px]">
        <SectionHead title={content.blogTeaser.title} link={{ label: content.blogTeaser.link, href: "/blog" }} />
        <div className="grid gap-8 md:grid-cols-3">
          {posts.slice(0, 3).map((p) => <PostCard key={p.slug} post={p} compact />)}
        </div>
      </div>
    </section>
  );
}

/* ---------- Works ---------- */

const trackSlug: Record<Project["category"], string> = { "Product design": "product-design", "Web development": "web-development", "Branding & graphics": "branding", "Motion & video editing": "motion-video" };
const fallbackTracks: { category: Project["category"]; title: string; text: string }[] = [
  { category: "Product design", title: "Product & UI design", text: "" },
  { category: "Web development", title: "Web development", text: "" },
  { category: "Branding & graphics", title: "Branding & graphics", text: "" },
  { category: "Motion & video editing", title: "Motion & video editing", text: "" },
];

function TrackHead({ title, text, count }: { title: string; text?: string; count: number }) {
  return (
    <div className="mb-10 max-w-[65ch]">
      <h2 className="h2">
        {title} <span className="align-super font-display text-base font-medium text-muted">{count}</span>
      </h2>
      {text && <p className="mt-4 text-muted">{text}</p>}
    </div>
  );
}

const noFirst: string[] = [];
/** a work shows under its own group, and under any others it also belongs to */
const inGroup = (p: Project, c: Project["category"]) => p.category === c || !!p.also?.includes(c);

export function WorkPage() {
  const tracks = (content.pages.work.tracks?.length ? content.pages.work.tracks : fallbackTracks).filter((t) => projects.some((p) => inGroup(p, t.category)));
  const [params, setParams] = useSearchParams();
  const scroll = useScrollApi();
  const group = params.get("group") ?? "";
  const active = tracks.find((t) => trackSlug[t.category] === group);
  const page = Math.max(0, (Number(params.get("page")) || 1) - 1);
  const list = useMemo(() => (active ? projects.filter((p) => inGroup(p, active.category)) : projects), [active?.category]); // eslint-disable-line react-hooks/exhaustive-deps
  const label = (t: (typeof tracks)[number]) => `${t.title} (${projects.filter((p) => inGroup(p, t.category)).length})`;
  const options = [`All (${projects.length})`, ...tracks.map(label)];
  const value = active ? label(active) : options[0];
  const pick = (o: string) => {
    const t = tracks.find((x) => label(x) === o);
    setParams(t ? { group: trackSlug[t.category] } : {}, { replace: true });
  };
  const settled = (n: number) => setParams({ ...(active ? { group } : {}), ...(n > 0 ? { page: String(n + 1) } : {}) }, { replace: true });
  // a page picked from halfway down starts at its top
  const toWorks = () => {
    const el = document.getElementById("works");
    if (el && el.getBoundingClientRect().top < -40) scroll.toY(el.getBoundingClientRect().top + window.scrollY - 24, true);
  };
  // coming back from a project, or opening a link to a page: skip the title and land on the works
  useEffect(() => {
    if (!params.has("page")) return;
    const t = setTimeout(() => {
      const el = document.getElementById("works");
      if (el) scroll.toY(el.getBoundingClientRect().top + window.scrollY - 24);
    }, 80);
    return () => clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useTitle(active ? `${active.title} Works, ${site.name}` : site.seo?.titles?.work || `Works, ${site.name}`);
  return (
    <>
      <PageTitle crumb={[{ label: "Works" }]} title={content.pages.work.title} />
      <section className="frame">
        <div className="rule band pb-0 pt-[60px]">
          <Filters options={options} value={value} onChange={pick} />
          <div className="mt-14">
            {active ? <TrackHead title={active.title} text={active.text} count={list.length} /> : <h2 className="sr-only">All works</h2>}
            <div id="works">
              <WorkBook key={active ? group : "all"} list={list} first={content.pages.work.first ?? noFirst} start={page} onSettle={settled} onPick={toWorks} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

/* ---------- Project page ---------- */

function MetaCell({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="relative bg-paper-2 p-6">
      <span className="absolute right-4 top-4 size-1 rounded-full bg-ink/60" aria-hidden="true" />
      <p className="font-display text-[13px] uppercase text-muted">{label}</p>
      <div className="mt-2 font-display text-[19px] font-medium">{children}</div>
    </div>
  );
}

/* One case-study image. Full images span the row (1890 × 1000), halves sit two to a row (914 × 1000).
   With no image yet, a placeholder in the project's colours shows the size to upload. */
const SHAPES: Project["shape"][] = ["circle", "half", "stripes", "stack", "ring", "bars", "split", "dots"];
/* A whole-page screenshot in a browser window that scrolls on its own. */
function PageShot({ g, k, project, onOpen }: { g: GalleryImage; k: number; project: Project; onOpen?: () => void }) {
  const site = (project.links || []).find((l) => /^https?:/.test(l.url) && !/figma\.com/.test(l.url))?.url;
  const host = site ? new URL(site).host.replace(/^www\./, "") : project.title.toLowerCase().replace(/\s+/g, "") + ".com";
  const [hint, setHint] = useState(true);
  // Phones: once the inner page is at its top or bottom, the finger moves the whole page.
  // A swipe that starts at the edge is normally handed over by the browser. Two cases are not, and are done here:
  // a swipe that reaches the edge halfway, and a browser that keeps hold of the inner page while it bounces.
  const touch = useRef<{ y: number; t: number; ours: boolean; moved: boolean; speed: number; pushed: number; since: number; pageY: number } | null>(null);
  const coast = useRef(0), frame = useRef(0);
  const halt = () => { clearTimeout(coast.current); cancelAnimationFrame(frame.current); };
  useEffect(() => halt, []);
  const atEdge = (el: HTMLElement, down: boolean) =>
    down ? el.scrollTop + el.clientHeight >= el.scrollHeight - 2 : el.scrollTop <= 1;
  function chainStart(e: import("react").TouchEvent<HTMLDivElement>) {
    halt();
    if (e.touches.length !== 1) { touch.current = null; return; }
    const el = e.currentTarget;
    const scrolls = el.scrollHeight > el.clientHeight + 2;
    touch.current = { y: e.touches[0].clientY, t: e.timeStamp, ours: scrolls && !atEdge(el, true) && !atEdge(el, false), moved: false, speed: 0, pushed: 0, since: e.timeStamp, pageY: window.scrollY };
  }
  function chainMove(e: import("react").TouchEvent<HTMLDivElement>) {
    const t = touch.current;
    if (!t || e.touches.length !== 1) return;
    const y = e.touches[0].clientY;
    const dy = t.y - y;
    const dt = Math.max(1, e.timeStamp - t.t);
    t.y = y;
    t.t = e.timeStamp;
    if (dy === 0) return;
    if (!atEdge(e.currentTarget, dy > 0)) { t.moved = false; t.pushed = 0; t.since = e.timeStamp; t.pageY = window.scrollY; return; }
    t.speed = t.speed * 0.6 + (dy / dt) * 0.4;
    if (!t.ours) {
      // the browser should be moving the page by now; if the finger has travelled and it has not, take over
      t.pushed += dy;
      if (Math.abs(t.pushed) < 28 || e.timeStamp - t.since < 140 || Math.abs(window.scrollY - t.pageY) > 1) return;
      t.ours = true;
    }
    t.moved = true;
    window.scrollBy(0, dy);
  }
  // let the page glide on after the finger lifts, as a normal swipe does
  function chainEnd(e: import("react").TouchEvent<HTMLDivElement>) {
    const t = touch.current;
    touch.current = null;
    if (!t || e.timeStamp - t.t > 80 || Math.abs(t.speed) < 0.15) return;
    if (t.moved) glide(t.speed);
    else if (!t.ours && Math.abs(t.pushed) >= 28) {
      // a quick flick: give the browser a moment, and only step in if the page stayed put
      const { pageY, speed } = t;
      coast.current = window.setTimeout(() => { if (Math.abs(window.scrollY - pageY) <= 1) glide(speed); }, 90);
    }
  }
  function glide(speed: number) {
    let v = Math.max(-3, Math.min(3, speed)), last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(40, now - last);
      last = now;
      window.scrollBy(0, v * dt);
      v *= Math.pow(0.996, dt);
      if (Math.abs(v) > 0.03) frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  }
  return (
    <motion.figure
      className="relative overflow-hidden bg-paper-2 shadow-[inset_0_0_0_1px_var(--line)] md:col-span-2"
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 1.1, ease }}
    >
      <div className="flex items-center gap-3 border-b border-line px-4 py-3">
        <span className="flex gap-1.5" aria-hidden="true">
          <i className="size-2.5 rounded-full bg-ink/20" /><i className="size-2.5 rounded-full bg-ink/20" /><i className="size-2.5 rounded-full bg-ink/20" />
        </span>
        <span className="min-w-0 flex-1 truncate bg-ink/[0.06] px-3 py-1 text-center text-[12px] text-muted">{host}</span>
        {g.image && onOpen ? (
          <button type="button" onClick={onOpen} className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.06em] text-muted transition hover:text-purple">
            <ArrowsOutIcon size={14} aria-hidden="true" /> <span className="hidden sm:inline">View full screen</span><span className="sm:hidden">Expand</span>
          </button>
        ) : (
          <span className="hidden text-[11px] uppercase tracking-[0.06em] text-muted sm:block">Full page</span>
        )}
      </div>
      <div
        data-lenis-prevent
        onScroll={() => hint && setHint(false)}
        onTouchStart={(e) => chainStart(e)}
        onTouchMove={(e) => chainMove(e)}
        onTouchEnd={(e) => chainEnd(e)}
        className="relative h-[min(82vh,900px)] overflow-y-auto overscroll-y-auto [scrollbar-width:thin] [-webkit-overflow-scrolling:touch] max-md:h-[70vh]"
      >
        {g.image ? (
          <img src={asset(g.image)} alt={g.alt || `${project.title}: full page`} loading="lazy" decoding="async" onClick={onOpen} className="block w-full cursor-zoom-in" />
        ) : (
          <div className="relative h-[1800px]">
            <Poster title="" palette={project.palette} shape={SHAPES[(SHAPES.indexOf(project.shape) + k + 1) % SHAPES.length]} size="peek" />
            <span className="absolute left-4 top-4 bg-paper/80 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.04em] text-ink backdrop-blur-sm">Full-page placeholder · 2560 px wide</span>
          </div>
        )}
      </div>
      <motion.span
        animate={{ opacity: hint ? 1 : 0, y: hint ? 0 : 8 }}
        className="pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 bg-ink px-4 py-2 text-[12px] uppercase tracking-[0.06em] text-paper shadow-lg"
      >
        Scroll inside to see the whole page
      </motion.span>
    </motion.figure>
  );
}

function GalleryShot({ g, k, project, onOpen }: { g: GalleryImage; k: number; project: Project; onOpen?: () => void }) {
  if (g.size === "page") return <PageShot g={g} k={k} project={project} onOpen={onOpen} />;
  const full = g.size !== "half";
  const size = full ? "1890 × 1000" : "914 × 1000";
  return (
    <motion.figure
      className={`relative overflow-hidden ${full ? "aspect-[1890/1000] md:col-span-2" : "aspect-[914/1000]"}`}
      initial={{ opacity: 0, y: 50, clipPath: "inset(12% 0% 0% 0%)" }}
      whileInView={{ opacity: 1, y: 0, clipPath: "inset(0% 0% 0% 0%)" }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 1.1, delay: full ? 0 : (k % 2) * 0.1, ease }}
    >
      {g.image ? (
        <button type="button" onClick={onOpen} aria-label={`View larger: ${g.alt || `${project.title} image ${k + 1}`}`} className="group block size-full cursor-zoom-in">
          <img src={asset(g.image)} alt={g.alt || `${project.title} image ${k + 1}`} loading="lazy" className="size-full object-cover transition-transform duration-[1400ms] ease-out-expo group-hover:scale-[1.03]" />
          <span className="pointer-events-none absolute right-3 top-3 grid size-10 place-items-center bg-ink/70 text-paper opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100" aria-hidden="true">
            <ArrowsOutIcon size={18} />
          </span>
        </button>
      ) : (
        <div className="relative size-full">
          <Poster title="" palette={project.palette} shape={SHAPES[(SHAPES.indexOf(project.shape) + k + 1) % SHAPES.length]} size="peek" />
          <span className="absolute bottom-4 left-4 bg-paper/80 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.04em] text-ink backdrop-blur-sm">
            Image placeholder · {size} px
          </span>
        </div>
      )}
    </motion.figure>
  );
}

/* Figma embed URL for a prototype or design link, or null if it isn't a Figma link. */
function figmaEmbed(link: string) {
  try {
    const u = new URL(link.trim());
    if (!/(^|\.)figma\.com$/.test(u.hostname)) return null;
    const m = u.pathname.match(/^\/(proto|design|file|board|slides)\/([^/]+)(\/[^/]+)?/);
    if (!m) return null;
    const e = new URL(`https://embed.figma.com/${m[1] === "file" ? "design" : m[1]}/${m[2]}${m[3] || ""}`);
    const node = u.searchParams.get("node-id");
    if (node) e.searchParams.set("node-id", node);
    const start = u.searchParams.get("starting-point-node-id");
    if (start) e.searchParams.set("starting-point-node-id", start);
    e.searchParams.set("embed-host", "share");
    if (m[1] === "proto") {
      e.searchParams.set("hide-ui", "1");
      e.searchParams.set("scaling", "scale-down-width");
      e.searchParams.set("content-scaling", "fixed");
    }
    return e.toString();
  } catch {
    return null;
  }
}

/* Interactive Figma prototype. Loads only when asked, so the page stays fast. */
function VideoGrid({ project }: { project: Project }) {
  const vids = (project.videos || []).filter((v) => v.src);
  const box = useRef<HTMLDivElement>(null);
  if (!vids.length) return null;
  const only = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    box.current?.querySelectorAll("video").forEach((v) => { if (v !== e.currentTarget) v.pause(); });
  };
  return (
    <section className="frame">
      <div className="rule px-4 py-[72px] md:px-8">
        <h2 className="h3 mb-8">Watch the videos</h2>
        <div ref={box} className={`grid grid-cols-2 gap-4 md:grid-cols-3 ${vids.every((v) => v.square) ? "" : "xl:grid-cols-4"}`}>
          {vids.map((v) => (
            <figure key={v.src} className={`bg-paper-2 p-3 ${v.wide ? "col-span-full" : ""}`}>
              <video
                src={asset(v.src)}
                poster={v.poster ? asset(v.poster) : undefined}
                controls
                playsInline
                preload="none"
                onPlay={only}
                className={`${v.wide ? "aspect-video" : v.square ? "aspect-square" : "aspect-[9/16]"} w-full bg-ink/5 object-cover`}
                aria-label={v.title}
              />
              <figcaption className="pt-3">
                {v.label && <span className="block text-[13px] text-muted">{v.label}</span>}
                <span className="block font-display text-[15px] font-medium leading-snug">{v.title}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

function PrototypeEmbed({ project }: { project: Project }) {
  const [on, setOn] = useState(false);
  const src = project.prototype ? figmaEmbed(project.prototype) : null;
  if (!src) return null;
  return (
    <section className="frame">
      <div className="rule px-4 py-4 md:px-8">
        <Rise className="flex flex-wrap items-end justify-between gap-4 pb-4 pt-6">
          <span>
            <p className="font-display text-[13px] uppercase text-muted">Prototype</p>
            <h2 className="h3 mt-2">Click through it yourself</h2>
          </span>
          <a href={project.prototype} target="_blank" rel="noreferrer" className="text-[15px] underline decoration-line-strong underline-offset-4 hover:text-purple">
            Open in Figma ↗
          </a>
        </Rise>
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-paper-2 max-md:aspect-[4/5]">
          {on ? (
            <iframe src={src} title={`${project.title} prototype`} className="absolute inset-0 size-full border-0" allowFullScreen loading="lazy" />
          ) : (
            <button type="button" onClick={() => setOn(true)} className="group absolute inset-0 size-full cursor-pointer">
              {project.cover ? (
                <img src={asset(project.cover)} alt="" className="size-full object-cover opacity-25 transition duration-700 group-hover:scale-[1.02] group-hover:opacity-15" />
              ) : (
                <Poster title="" palette={project.palette} shape={project.shape} size="peek" />
              )}
              <span className="absolute inset-0 grid place-items-center">
                <span className="btn btn-accent"><BtnInner>Load interactive prototype</BtnInner></span>
              </span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

export function CaseStudyPage() {
  const { slug } = useParams();
  const project = projects.find((p) => p.slug === slug);
  const longTitle = project ? `${project.title}: ${project.kind} case study, ${site.name}` : "";
  useTitle(project ? (longTitle.length <= 65 ? longTitle : `${project.title}, ${site.name}`) : "Project not found", project?.summary);
  const [viewer, setViewer] = useState<number | null>(null);
  useEffect(() => setViewer(null), [slug]);
  if (!project) return <NotFoundPage />;

  const others = nextWorks(project);
  const series = familyOf(project);
  const site_ = project.links[0];
  const shots: LightboxItem[] = [
    ...(project.cover ? [{ src: asset(project.cover), alt: `${project.title} cover` }] : []),
    ...(project.gallery || []).filter((g) => g.image).map((g, k) => ({ src: asset(g.image!), alt: g.alt || `${project.title} image ${k + 1}`, page: g.size === "page" })),
  ];
  const openShot = (src: string) => {
    const i = shots.findIndex((x) => x.src === src);
    if (i >= 0) setViewer(i);
  };

  return (
    <article key={project.slug}>
      <section className="frame pt-[136px] lg:pt-[92px]">
        <div className="px-4 pb-14 pt-20 md:px-8 md:pt-24">
          <motion.h1
            className="dot text-[clamp(40px,5vw,64px)] leading-[1.1]"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease }}
          >
            {project.title}
          </motion.h1>
          <motion.p
            className="mt-5 max-w-[60ch] font-display text-[clamp(18px,1.7vw,22px)] leading-snug"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.08, ease }}
          >
            {project.summary}
          </motion.p>
          <motion.div
            className="mt-10 grid gap-4 md:grid-cols-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.16, ease }}
          >
            <MetaCell label="Role">{project.role}</MetaCell>
            <MetaCell label="Status">{project.status}</MetaCell>
            <MetaCell label="What it is">{project.kind}</MetaCell>
            {site_ ? (
              <a
                href={site_.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-dark h-full min-h-[96px] normal-case"
              >
                <span className="flex items-center gap-2"><LinkSimpleIcon size={18} aria-hidden="true" /> {site_.label}</span>
              </a>
            ) : (
              <MetaCell label="Disciplines">{project.disciplines.join(", ")}</MetaCell>
            )}
          </motion.div>
        </div>
      </section>

      <section className="frame">
        <div className="rule px-4 py-4 md:px-8">
          <motion.div
            className="aspect-[4/3] overflow-hidden md:aspect-[1890/1000]"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.2, ease }}
          >
            {project.cover ? (
              <button type="button" onClick={() => openShot(asset(project.cover!))} aria-label={`View larger: ${project.title} cover`} className="block size-full cursor-zoom-in">
                <Poster title={project.title} kind={project.kind} palette={project.palette} shape={project.shape} cover={project.cover} size="hero" />
              </button>
            ) : (
              <Poster title={project.title} kind={project.kind} palette={project.palette} shape={project.shape} cover={project.cover} size="hero" />
            )}
          </motion.div>

          <div className="py-16">
            <p className="font-display text-[13px] uppercase text-muted">What I did:</p>
            <p className="mt-4 max-w-[70ch] font-display text-[clamp(20px,2vw,24px)] leading-snug">{project.overview}</p>
            <ul className="mt-10 grid gap-x-8 md:grid-cols-2">
              {project.did.map((d) => (
                <li key={d} className="flex gap-3 border-b border-dashed border-line py-5 font-display text-lg">
                  <AsteriskIcon size={18} className="mt-1 shrink-0 text-purple" aria-hidden="true" />
                  {d}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {project.gallery && project.gallery.length > 0 && (
        <section className="frame">
          <div className="rule grid gap-4 px-4 py-4 md:grid-cols-2 md:px-8">
            {project.gallery.map((g, k) => <GalleryShot key={k} g={g} k={k} project={project} onOpen={g.image ? () => openShot(asset(g.image!)) : undefined} />)}
          </div>
        </section>
      )}

      <AnimatePresence>
        {viewer !== null && <Lightbox items={shots} index={viewer} onIndex={setViewer} onClose={() => setViewer(null)} />}
      </AnimatePresence>

      <VideoGrid project={project} />

      <PrototypeEmbed project={project} />

      <section className="frame">
        <div className="rule grid gap-4 px-4 py-4 md:grid-cols-2 md:px-8">
          <Rise className="flex min-h-[320px] flex-col justify-between bg-paper-2 p-8 md:col-span-2 md:min-h-[400px]">
            <p className="font-display text-[13px] uppercase text-muted">The problem</p>
            <p className="max-w-[40ch] font-display text-[clamp(24px,3vw,40px)] font-medium leading-tight">{project.problem}</p>
          </Rise>
          {project.highlights.map((h, k) => (
            <Rise key={h.title} delay={(k % 2) * 0.06} className="flex min-h-[280px] flex-col justify-between bg-card p-8">
              {h.image ? <img src={asset(h.image)} alt={h.title} loading="lazy" className="mb-6 aspect-[4/3] w-full object-cover" /> : <span className="font-display text-lg">0{k + 1}/</span>}
              <span>
                <h3 className="h3">{h.title}</h3>
                <p className="mt-3 text-[15px]">{h.text}</p>
              </span>
            </Rise>
          ))}
        </div>
      </section>

      <section className="frame">
        <div className="rule px-4 py-4 md:px-8">
          <Rise className="bg-muted p-[clamp(28px,5vw,64px)] text-paper">
            <span className="font-display text-[88px] leading-none" aria-hidden="true">“</span>
            <p className="font-display text-[13px] uppercase opacity-80">The key decision: {project.decision.title}</p>
            <p className="mt-4 max-w-[48ch] font-display text-[clamp(22px,2.6vw,34px)] font-medium leading-snug">{project.decision.text}</p>
          </Rise>
          {project.quote?.text && (
            <Rise className="mt-4 bg-paper-2 p-[clamp(28px,5vw,64px)]">
              <p className="max-w-[44ch] font-display text-[clamp(24px,2.8vw,38px)] font-medium leading-snug">“{project.quote.text}”</p>
              <div className="mt-8 flex items-center gap-4">
                {project.quote.photo ? (
                  <img src={asset(project.quote.photo)} alt="" className="size-12 rounded-full object-cover" />
                ) : (
                  <span className="grid size-12 place-items-center rounded-full bg-purple font-display text-purple-ink">{project.quote.name.slice(0, 1)}</span>
                )}
                <span>
                  <span className="block">{project.quote.name},</span>
                  <span className="block text-muted">{project.quote.role}</span>
                </span>
              </div>
            </Rise>
          )}
          {project.note && <p className="mt-6 max-w-[70ch] text-[15px] text-muted">Note: {project.note}</p>}
          <div className="mt-6 flex flex-wrap gap-2">{project.stack.map((s) => <span key={s} className="tag">{s}</span>)}</div>
        </div>
      </section>

      {series.length > 1 && (
        <section className="frame">
          <div className="rule px-4 py-[72px] md:px-8">
            <h2 className="h3 mb-8">More of {project.family}</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {series.map((s) => {
                const here = s.slug === project.slug;
                return (
                  <Link
                    key={s.slug}
                    to={`/work/${s.slug}`}
                    aria-current={here ? "page" : undefined}
                    className={`group block p-3 transition-colors duration-300 ${here ? "bg-purple text-purple-ink" : "bg-paper-2 hover:bg-card"}`}
                  >
                    <div className="aspect-[1.89] overflow-hidden">
                      <Poster title={s.title} kind={s.kind} palette={s.palette} shape={s.shape} cover={s.cover} />
                    </div>
                    <p className="mt-3 font-display text-[15px] font-medium leading-snug">{s.title.replace(new RegExp(`^${project.family}\\s*`, "i"), "") || s.title}</p>
                    <p className={`text-[13px] ${here ? "" : "text-muted"}`}>{here ? "You are here" : s.kind}</p>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <section className="frame">
        <div className="rule px-4 py-[84px] md:px-8">
          <div className="mb-10 flex flex-wrap items-center justify-between gap-6">
            <h2 className="h3">More work</h2>
            <Link to={`/work?group=${({ "Product design": "product-design", "Web development": "web-development", "Branding & graphics": "branding", "Motion & video editing": "motion-video" } as const)[project.category]}`} className="link-arrow"><span>All {project.category} work</span><span><ArrowUpRightIcon size={18} aria-hidden="true" /></span></Link>
          </div>
          <div className="grid gap-8 md:grid-cols-2">{others.map((p) => <ProjectCard key={p.slug} p={p} />)}</div>
        </div>
      </section>
    </article>
  );
}

/* ---------- About ---------- */

/* Portrait card: reveals with a wipe, drifts on scroll, tilts toward the pointer, with a slowly turning badge. */
function Portrait({ photo, onError }: { photo: boolean; onError: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [40, -40]);
  const rx = useSpring(0, { stiffness: 180, damping: 18 });
  const ry = useSpring(0, { stiffness: 180, damping: 18 });
  return (
    <motion.div
      ref={ref}
      style={{ y }}
      className="relative mx-auto w-full max-w-[420px]"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        rx.set(((e.clientY - r.top) / r.height - 0.5) * -10);
        ry.set(((e.clientX - r.left) / r.width - 0.5) * 12);
      }}
      onPointerLeave={() => { rx.set(0); ry.set(0); }}
      initial="off"
      whileInView="on"
      viewport={{ once: true, amount: 0.3 }}
    >
      <motion.div
        className="relative aspect-[4/5] overflow-hidden bg-[#1d1430]"
        style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}
        variants={{ off: { clipPath: "inset(100% 0% 0% 0%)" }, on: { clipPath: "inset(0% 0% 0% 0%)", transition: { duration: 1.2, ease } } }}
      >
        {photo ? (
          <img src={asset(site.portrait)} alt={site.name} className="size-full object-cover" onError={onError} />
        ) : (
          <span className="grid size-full place-items-center font-display text-[120px] font-bold text-[#cbb8f5]">CA</span>
        )}
      </motion.div>
      <span className="tool-orbit absolute -bottom-8 -left-8 grid size-28 place-items-center rounded-full bg-purple text-purple-ink" aria-hidden="true">
        <svg viewBox="0 0 100 100" className="absolute inset-0 size-full">
          <defs><path id="badge-circle" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" /></defs>
          <text className="fill-current font-mono text-[9px] uppercase tracking-[0.08em]"><textPath href="#badge-circle" textLength="236" lengthAdjust="spacing">{content.pages.about.badge}</textPath></text>
        </svg>
      </span>
    </motion.div>
  );
}

export function AboutPage() {
  const navigate = useNavigate();
  const [photo, setPhoto] = useState(true);
  useTitle(site.seo?.titles?.about || `About, ${site.name}`);
  return (
    <>
      <PageTitle crumb={[{ label: "About" }]} title={content.pages.about.title} />
      <section className="frame">
        <div className="rule band grid items-center gap-14 py-[120px] lg:grid-cols-[1.2fr_0.8fr]">
          <Stagger className="grid max-w-[60ch] gap-5">{[
            ...content.pages.about.paragraphs.map((t, i) => <p key={i}>{t}</p>),
            <div key="cta" className="mt-4 flex flex-wrap gap-3">
              <a href={resumeUrl} target="_blank" rel="noopener noreferrer" className="btn btn-accent"><BtnInner>{content.pages.about.resume}</BtnInner></a>
              <Link to="/contact" className="btn btn-dark"><BtnInner>{content.pages.about.contact}</BtnInner></Link>
            </div>,
          ]}</Stagger>
          <Portrait photo={photo} onError={() => setPhoto(false)} />
        </div>
      </section>
      <WhatIDo onOpen={(s) => navigate(`/work/${s}`)} />
      <Timeline />
      <Toolkit />
    </>
  );
}

/* ---------- Blog ---------- */

const tagsAll = ["All", ...Array.from(new Set(posts.flatMap((p) => p.tags)))];

/* Blog grid card, as in the template: small square cover top left, arrow top right, date and title at the bottom. */
function PostTile({ post }: { post: Post }) {
  const cover = postCover(post);
  return (
    <Centred className="h-full">
      <Link to={`/blog/${post.slug}`} data-cursor="Read" className="flex h-full min-h-[clamp(340px,36vw,500px)] flex-col justify-between bg-paper-2 p-8 transition-colors duration-500 group-hover:bg-card">
        <div className="flex items-start justify-between gap-4">
          <div className="size-[100px] overflow-hidden transition-[width,height] duration-700 ease-out-expo group-hover:size-[128px]">
            <Poster title="" palette={cover.palette} shape={cover.shape} cover={cover.cover} size="peek" />
          </div>
          <span className="grid size-9 place-items-center text-muted transition-colors duration-300 group-hover:bg-purple group-hover:text-purple-ink">
            <ArrowUpRightIcon size={20} aria-hidden="true" />
          </span>
        </div>
        <div>
          <p className="font-mono text-[15px] text-muted">{post.date}</p>
          <h3 className="mt-3 max-w-[22ch] font-display text-[clamp(22px,2vw,28px)] font-medium leading-snug">{post.title}</h3>
        </div>
      </Link>
    </Centred>
  );
}

function PostCard({ post, compact = false }: { post: Post; compact?: boolean }) {
  const cover = postCover(post);
  if (compact) {
    return (
      <Centred><Link to={`/blog/${post.slug}`} data-cursor="Read" className="block">
        <div className="aspect-[4/3] overflow-hidden">
          <div className="size-full transition-transform duration-[1200ms] ease-out-expo group-hover:scale-[1.05]">
            <Poster title="" palette={cover.palette} shape={cover.shape} cover={cover.cover} size="peek" />
          </div>
        </div>
        <p className="mt-5 text-muted">{post.date}</p>
        <h3 className="mt-2 font-display text-[clamp(20px,1.8vw,26px)] font-medium leading-snug transition-colors group-hover:text-purple">{post.title}</h3>
      </Link></Centred>
    );
  }
  return (
    <Centred>
    <Link to={`/blog/${post.slug}`} data-cursor="Read" className="grid gap-6 bg-paper-2 p-8 transition-colors duration-500 group-hover:bg-card md:min-h-[500px] md:grid-cols-2 md:gap-8">
      <div className="aspect-square overflow-hidden md:aspect-auto md:h-full">
        <div className="size-full transition-transform duration-[1200ms] ease-out-expo group-hover:scale-[1.05]">
          <Poster title="" palette={cover.palette} shape={cover.shape} cover={cover.cover} size="peek" />
        </div>
      </div>
      <div className="flex flex-col justify-between gap-8 p-2 md:p-4">
        <div className="flex items-start justify-between gap-4">
          <p className="font-mono text-[15px] text-muted">{post.date}</p>
          <span className="grid size-9 place-items-center text-muted transition-colors duration-300 group-hover:bg-purple group-hover:text-purple-ink">
            <ArrowUpRightIcon size={20} aria-hidden="true" />
          </span>
        </div>
        <h3 className="max-w-[24ch] font-display text-[clamp(24px,2.4vw,34px)] font-medium leading-snug">{post.title}</h3>
      </div>
    </Link>
    </Centred>
  );
}

export function BlogPage() {
  const [tag, setTag] = useState("All");
  useTitle(site.seo?.titles?.blog || `Blog, ${site.name}`);
  const list = posts.filter((p) => tag === "All" || p.tags.includes(tag));
  return (
    <>
      <PageTitle crumb={[{ label: "Blog" }]} title={content.pages.blog.title} />
      <section className="frame">
        <div className="rule band py-[60px]">
          <Filters options={tagsAll} value={tag} onChange={setTag} />
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <AnimatePresence mode="popLayout">
              {list.map((p, i) => (
                <motion.div
                  key={p.slug}
                  layout
                  className={i === 0 ? "md:col-span-2" : ""}
                  initial={{ opacity: 0, y: 60 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.8, delay: i === 0 ? 0 : ((i - 1) % 2) * 0.1, ease }}
                >
                  {i === 0 ? <PostCard post={p} /> : <PostTile post={p} />}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </section>
    </>
  );
}

export function BlogPostPage() {
  const { slug } = useParams();
  const post = posts.find((p) => p.slug === slug);
  useTitle(post ? `${post.title}, Cyril Adesegha` : "Post not found", post?.intro);
  if (!post) return <NotFoundPage />;
  const cover = postCover(post);
  const related = posts.filter((p) => p.slug !== post.slug).slice(0, 2);
  return (
    <article key={post.slug}>
      <PageTitle crumb={[{ label: "Blog", to: "/blog" }]} title={post.title} />
      <section className="frame">
        <div className="rule px-4 py-[60px] md:px-8">
          <div className="mx-auto max-w-[960px]">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p>{post.date}</p>
              <div className="flex gap-2">{post.tags.map((t) => <span key={t} className="bg-paper-2 px-4 py-2 text-[15px]">{t}</span>)}</div>
            </div>
            <Rise className="mt-8 aspect-[16/10] overflow-hidden">
              <Poster title={cover.title} kind={cover.kind} palette={cover.palette} shape={cover.shape} cover={cover.cover} size="hero" />
            </Rise>
            <p className="mt-14 font-display text-[clamp(19px,1.6vw,22px)] font-medium leading-relaxed">{post.intro}</p>
            {post.sections.map((s) => (
              <section key={s.heading} className="mt-14">
                <h2 className="font-display text-[clamp(28px,2.6vw,38px)] font-medium leading-tight">{s.heading}</h2>
                {s.body.map((b) => <p key={b} className="mt-5 font-display text-[17px] font-medium leading-relaxed">{b}</p>)}
              </section>
            ))}
          </div>
        </div>
      </section>
      <section className="frame">
        <div className="rule px-4 py-[84px] md:px-8">
          <div className="mb-10 flex flex-wrap items-center justify-between gap-6">
            <h2 className="h2">Related Writing</h2>
            <Link to="/blog" className="link-arrow"><span>{content.blogTeaser.link}</span><span><ArrowUpRightIcon size={18} aria-hidden="true" /></span></Link>
          </div>
          <div className="grid gap-8 md:grid-cols-2">{related.map((p) => <PostCard key={p.slug} post={p} compact />)}</div>
        </div>
      </section>
    </article>
  );
}

/* ---------- Contact ---------- */

/* Greeting bubble that cycles "hello" through many languages. The old word grows and fades out, the new one springs in. */
const hellos = content.pages.contact.hellos.length ? content.pages.contact.hellos : ["Hello!"];

function HelloSticker() {
  const [i, setI] = useState(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    const id = window.setInterval(() => setI((n) => (n + 1) % hellos.length), 2200);
    return () => window.clearInterval(id);
  }, []);
  const word = hellos[i % hellos.length];
  return (
    <div className="relative mx-auto grid h-[120px] place-items-center" aria-label="Hello in many languages" role="img">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={word}
          aria-hidden="true"
          className="relative inline-block -rotate-6 whitespace-nowrap bg-purple px-6 py-3 font-display text-3xl font-bold text-purple-ink"
          initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.3 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 3 }}
          transition={{ scale: { type: "spring", stiffness: 260, damping: 14 }, opacity: { duration: 0.3 } }}
        >
          {word}
          <span className="absolute -bottom-3 left-6 size-0 border-x-[10px] border-t-[14px] border-x-transparent border-t-purple" aria-hidden="true" />
        </motion.span>
      </AnimatePresence>
    </div>
  );
}

export function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [err, setErr] = useState("");
  const [hp, setHp] = useState("");
  const shownAt = useRef(Date.now());
  const cp = content.pages.contact;
  useTitle(site.seo?.titles?.contact || `Contact, ${site.name}`, content.pages.contact.intro);
  const field = (k: keyof typeof form) => ({
    id: `c-${k}`,
    value: form[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value }),
  });
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("sending");
    const r = await sendMessage({ ...form, source: "contact", website: hp, shownAt: shownAt.current });
    if (r.ok) { setState("sent"); setForm({ name: "", email: "", phone: "", message: "" }); }
    else { setState("error"); setErr(r.error); }
  };
  const input = "mt-3 w-full bg-paper-2 px-6 py-5 font-mono text-base text-ink transition-[box-shadow,background-color] duration-300 placeholder:text-muted/70 hover:bg-card focus:bg-card focus:shadow-[inset_0_-2px_0_var(--purple)] focus:outline-none";
  return (
    <>
    <section className="frame relative overflow-hidden pt-[136px] lg:pt-[92px]">
      {/* soft spotlight glow, top-left, as in the template */}
      <div
        className="pointer-events-none absolute -left-40 -top-40 size-[900px] rounded-full opacity-60"
        style={{ background: "radial-gradient(closest-side, color-mix(in srgb, var(--purple) 22%, transparent), transparent)" }}
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-[1100px] px-6 pb-[120px] pt-24 text-center">
        <HelloSticker />
        <DotTitle text={cp.title} className="dot mt-10 text-[clamp(44px,5.6vw,76px)] leading-[1.1]" delay={0.1} />
        <motion.p className="mt-6" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.7, ease }}>{cp.intro}</motion.p>

        <motion.form
          onSubmit={submit}
          className="mt-10 grid gap-6 text-left"
          initial="off"
          animate="on"
          variants={{ on: { transition: { staggerChildren: 0.08, delayChildren: 0.4 } } }}
        >
          <motion.label variants={formIn} htmlFor="c-name" className="font-display">Your Name<input {...field("name")} required placeholder="Jane Smith" className={input} /></motion.label>
          <motion.label variants={formIn} htmlFor="c-email" className="font-display">Email Address<input {...field("email")} required type="email" placeholder="sample@company.com" className={input} /></motion.label>
          <motion.label variants={formIn} htmlFor="c-phone" className="font-display">Phone Number<input {...field("phone")} type="tel" placeholder="e.g. +1 234 567 8900" className={input} /></motion.label>
          <motion.label variants={formIn} htmlFor="c-message" className="font-display">Message<textarea {...field("message")} required rows={5} placeholder="Your Message" className={input} /></motion.label>
          <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" name="website" value={hp} onChange={(e) => setHp(e.target.value)} />
          <motion.button variants={formIn} whileTap={{ scale: 0.98 }} type="submit" disabled={state === "sending"} className="btn btn-accent w-full disabled:opacity-70">
            <BtnInner>{state === "sending" ? "Sending…" : cp.button}</BtnInner>
          </motion.button>
          <AnimatePresence mode="wait">
            <motion.p
              key={state}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`text-center text-[15px] ${state === "error" ? "text-[#ff8f8f]" : state === "sent" ? "text-purple" : "text-muted"}`}
              aria-live="polite"
            >
              {state === "sent" ? cp.sent : state === "error" ? err : "\u00a0"}
            </motion.p>
          </AnimatePresence>
        </motion.form>
      </div>
    </section>
    <Faq />
    </>
  );
}

/* ---------- 404 ---------- */

export function NotFoundPage() {
  useTitle(`Page not found, ${site.name}`);
  return (
    <>
      <PageTitle crumb={[{ label: "404" }]} title={content.pages.notFound.title} sub={content.pages.notFound.sub} />
      <section className="frame">
        <div className="rule flex flex-wrap justify-center gap-3 py-16">
          <Link to="/" className="btn btn-accent"><BtnInner>Go home</BtnInner></Link>
          <Link to="/work" className="btn btn-dark"><BtnInner>See the work</BtnInner></Link>
        </div>
      </section>
    </>
  );
}
