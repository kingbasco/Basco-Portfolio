/* Sections rebuilt from the Noirspace Framer template, filled with Basco's own content. */
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  CaretDownIcon,
  CubeIcon,
  FlowArrowIcon,
  LightbulbIcon,
  PaintBrushIcon,
  PlayIcon,
  RocketLaunchIcon,
  SealCheckIcon,
  GithubLogoIcon,
  MoonIcon,
  SunIcon,
} from "@phosphor-icons/react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";
import { BtnInner, Roll, WaveLines } from "./fx";
import { adobeLogos } from "../adobeLogos";
import {
  siClaude,
  siCloudflare,
  siDavinciresolve,
  siBehance,
  siFigma,
  siInstagram,
  siGithub,
  siShopify,
  siSketch,
  siWordpress,
  siNextdotjs,
  siReact,
  siSupabase,
  siTypescript,
  siVercel,
  siVite,
} from "simple-icons";
import { credits, experience, pillars, projects, reels, site } from "../content";
import type { Reel } from "../types";
import { Magnetic } from "./Cursor";
import { Poster } from "./Poster";
import { ReelFace } from "./Reels";

const ease = [0.16, 1, 0.3, 1] as const;
const asset = (p: string) => `${import.meta.env.BASE_URL}${p}`;

/* ---------- shared bits ---------- */

/** The 4-point star used across the template. */
export function Star({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
      <path d="M12 2c.6 4.9 3.1 7.4 10 10-6.9 2.6-9.4 5.1-10 10-.6-4.9-3.1-7.4-10-10 6.9-2.6 9.4-5.1 10-10Z" />
    </svg>
  );
}

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="Basco, home">
      <span className="grid size-8 place-items-center bg-purple font-display text-lg font-extrabold text-purple-ink">b</span>
      <span className="font-display text-[22px] font-semibold tracking-tight">Basco</span>
    </Link>
  );
}

export function Rise({ children, className = "", delay = 0, y = 40 }: { children: ReactNode; className?: string; delay?: number; y?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.9, delay, ease }}
    >
      {children}
    </motion.div>
  );
}

export function SectionHead({ title, link }: { title: string; link?: { label: string; href: string; newTab?: boolean } }) {
  return (
    <div className="mb-14 flex flex-wrap items-center justify-between gap-6">
      <Rise><h2 className="h2">{title}</h2></Rise>
      {link && (
        link.href.startsWith("/") && !link.newTab ? (
          <Link to={link.href} className="link-arrow">
            <span>{link.label}</span>
            <span><ArrowRightIcon size={18} aria-hidden="true" /></span>
          </Link>
        ) : (
          <a href={link.href} className="link-arrow" {...(link.newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
            <span>{link.label}</span>
            <span><ArrowRightIcon size={18} aria-hidden="true" /></span>
          </a>
        )
      )}
    </div>
  );
}

/* ---------- theme toggle ---------- */

type Theme = "dark" | "light";

function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(() => (document.documentElement.dataset.theme as Theme) || "dark");
  const flip = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    const root = document.documentElement;
    root.classList.add("theme-fade");
    root.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch { /* storage unavailable */ }
    setTheme(next);
    window.setTimeout(() => root.classList.remove("theme-fade"), 450);
  };
  const toLight = theme === "dark";
  return (
    <button
      type="button"
      onClick={flip}
      aria-label={toLight ? "Switch to light mode" : "Switch to dark mode"}
      title={toLight ? "Light mode" : "Dark mode"}
      className="relative grid size-12 shrink-0 place-items-center overflow-hidden shadow-[inset_0_0_0_1px_var(--line)] transition-colors hover:bg-ink hover:text-paper md:size-14"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={theme}
          initial={{ y: 18, rotate: -90, opacity: 0 }}
          animate={{ y: 0, rotate: 0, opacity: 1 }}
          exit={{ y: -18, rotate: 90, opacity: 0 }}
          transition={{ duration: 0.3, ease }}
        >
          {toLight ? <SunIcon size={20} aria-hidden="true" /> : <MoonIcon size={20} aria-hidden="true" />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

/* ---------- nav ---------- */

export function NoirNav() {
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setHidden(y > 600 && y > (scrollY.getPrevious() ?? 0)));
  const links = [
    ["Home", "/"],
    ["Work", "/work"],
    ["About", "/about"],
    ["Blog", "/blog"],
    ["Contact", "/contact"],
  ];
  return (
    <motion.header
      className="fixed inset-x-0 top-0 z-50 bg-paper/90 backdrop-blur-md"
      animate={{ y: hidden ? "-110%" : "0%" }}
      transition={{ duration: 0.45, ease }}
    >
      <div className="frame">
        <div className="band flex h-[92px] items-center justify-between gap-4">
          <Logo />
          <nav aria-label="Main" className="ml-auto hidden items-center gap-12 lg:flex">
            {links.map(([l, to]) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/"}
                className={({ isActive }) => `text-[15px] font-medium uppercase ${isActive ? "text-purple" : ""}`}
              >
                <Roll text={l.toUpperCase()} />
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2 sm:gap-3 lg:ml-12">
            <ThemeToggle />
            <Magnetic strength={0.2}>
              <Link to="/contact" aria-label="Let’s talk" className="btn btn-accent size-12 min-h-12 p-0 text-[15px] sm:size-auto sm:px-5 md:min-h-14 md:px-6">
                <BtnInner><span className="hidden sm:inline">Let’s talk</span></BtnInner>
              </Link>
            </Magnetic>
          </div>
        </div>
        <div className="rule" aria-hidden="true" />
      </div>
      {/* mobile links */}
      <nav aria-label="Main mobile" className="frame flex justify-between gap-2 overflow-x-auto px-5 py-3 text-[13px] uppercase lg:hidden">
        {links.map(([l, to]) => (
          <NavLink key={to} to={to} end={to === "/"} className={({ isActive }) => (isActive ? "text-purple" : "")}>{l}</NavLink>
        ))}
      </nav>
    </motion.header>
  );
}

/* ---------- hero ---------- */


export function NoirHero({ ready, onPlayReel }: { ready: boolean; onPlayReel: () => void }) {
  return (
    <section id="top" className="frame relative overflow-hidden pt-[136px] lg:pt-[92px]">
      <WaveLines />
      <div className="band relative grid items-center gap-14 pb-24 pt-16 lg:min-h-[860px] lg:grid-cols-[1.15fr_0.85fr] lg:pt-0">
        <div>
          <h1 className="font-display text-[clamp(48px,6.2vw,80px)] font-semibold leading-[1.2]">
            {["I design.", "I build.", "I create."].map((l, i) => (
              <span key={l} className="block overflow-hidden">
                <motion.span
                  className="block"
                  initial={{ y: "105%" }}
                  animate={ready ? { y: "0%" } : {}}
                  transition={{ duration: 1, delay: 0.1 * i, ease }}
                >
                  {l}
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={ready ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.9, delay: 0.45, ease }}>
            <p className="mt-6 max-w-[46ch]">Product designer and creative technologist. I design interfaces, build them in code, and make the motion that launches them.</p>
            <div className="mt-12 flex flex-wrap gap-4">
              <Magnetic strength={0.2}>
                <Link to="/contact" className="btn btn-accent"><BtnInner>Connect now</BtnInner></Link>
              </Magnetic>
              <Magnetic strength={0.2}>
                <Link to="/work" className="btn btn-dark"><BtnInner>See the work</BtnInner></Link>
              </Magnetic>
            </div>
            <div className="mt-12 flex flex-wrap items-center gap-x-12 gap-y-6">
              <div className="flex items-center gap-4">
                <div className="flex -space-x-3" aria-hidden="true">
                  {["#47126B", "#2F6B45", "#101B35"].map((c, i) => (
                    <span key={c} className="grid size-11 place-items-center rounded-full border-2 border-paper font-display text-xs font-bold text-white" style={{ background: c }}>
                      {["IB", "DS", "VU"][i]}
                    </span>
                  ))}
                </div>
                <div>
                  <p className="font-display text-2xl font-medium">Since 2016</p>
                  <p>Designing for brands</p>
                </div>
              </div>
              <a href="https://github.com/kingbasco" target="_blank" rel="noopener noreferrer" className="group">
                <p className="flex items-center gap-2 font-display text-2xl font-medium"><GithubLogoIcon size={26} weight="fill" aria-hidden="true" /> kingbasco</p>
                <p className="transition-colors group-hover:text-purple">Code on GitHub ↗</p>
              </a>
            </div>
          </motion.div>
        </div>
        <Badge ready={ready} onPlay={onPlayReel} />
      </div>
    </section>
  );
}

/** The hanging ID badge. It drops in, then sways toward the pointer. Click plays the showreel. */
function Badge({ ready, onPlay }: { ready: boolean; onPlay: () => void }) {
  const mx = useMotionValue(0);
  const rot = useSpring(useTransform(mx, [-1, 1], [7, -7]), { stiffness: 60, damping: 8 });
  const [photo, setPhoto] = useState(true);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const move = (e: PointerEvent) => mx.set((e.clientX / window.innerWidth) * 2 - 1);
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [mx]);
  return (
    <motion.div
      className="relative mx-auto w-full max-w-[400px] lg:-mt-24"
      style={{ rotate: rot, transformOrigin: "50% -120px" }}
      initial={{ y: -500 }}
      animate={ready ? { y: 0 } : {}}
      transition={{ type: "spring", stiffness: 70, damping: 11, delay: 0.2 }}
    >
      <div className="mx-auto h-[110px] w-[64px] bg-[#1c1c1c]" aria-hidden="true" />
      <div className="mx-auto -mt-3 h-6 w-[78px] rounded-sm bg-[#2a2a2a] shadow-[inset_0_-4px_0_#111]" aria-hidden="true" />
      <div className="mx-auto h-8 w-3 bg-[#2a2a2a]" aria-hidden="true" />
      <button
        type="button"
        onClick={onPlay}
        data-cursor="Play"
        aria-label="Play showreel"
        className="block w-full overflow-hidden rounded-xl bg-white text-left text-[#121212] shadow-[0_40px_80px_-20px_rgb(0_0_0/0.8)]"
      >
        <span className="relative block aspect-[4/3.3] bg-[#1d1430]">
          {photo ? (
            <img src={asset("portrait.jpg")} alt="Cyril Adesegha" className="size-full object-cover" onError={() => setPhoto(false)} />
          ) : (
            <span className="grid size-full place-items-center font-display text-[110px] font-bold text-[#cbb8f5]">CA</span>
          )}
          <span className="absolute -bottom-5 left-5 grid size-11 place-items-center rounded-full bg-purple text-purple-ink ring-4 ring-white">
            <SealCheckIcon size={24} weight="fill" aria-hidden="true" />
          </span>
        </span>
        <span className="block px-5 pb-5 pt-8">
          <span className="flex items-start justify-between gap-3">
            <span>
              <span className="block font-display text-[clamp(24px,2.2vw,32px)] font-medium leading-tight">Cyril Adesegha</span>
              <span className="block text-[15px]">Product Designer</span>
            </span>
            <span className="mt-2 flex items-center gap-1.5 whitespace-nowrap text-[15px] text-purple">
              <span className="size-2 rounded-full bg-purple" aria-hidden="true" /> Available now
            </span>
          </span>
          <span className="mt-5 flex items-end justify-between">
            <span className="font-display text-2xl italic">aka Basco</span>
            <span className="grid size-14 place-items-center bg-[#121212] text-white">
              <PlayIcon size={22} weight="fill" aria-hidden="true" />
            </span>
          </span>
        </span>
      </button>
    </motion.div>
  );
}

/* ---------- logo strip ---------- */

export function ClientStrip() {
  const row = (
    <span className="flex shrink-0 items-center gap-16 pr-16">
      {credits.map((c) => (
        <span key={c} className="flex items-center gap-3 font-display text-xl font-semibold text-muted/80">
          <Star className="size-5" />
          {c}
        </span>
      ))}
    </span>
  );
  return (
    <div className="frame">
      <div className="rule overflow-hidden py-9" aria-label="Clients and collaborators">
        <div className="flex w-max animate-[marquee_60s_linear_infinite]">{row}{row}</div>
      </div>
    </div>
  );
}

/* ---------- what I do (Design / Build / Create) ---------- */

export function WhatIDo({ onOpen }: { onOpen: (slug: string) => void }) {
  const [active, setActive] = useState(0);
  const p = pillars[active];
  return (
    <section id="what-i-do" className="frame">
      <div className="rule band py-[120px]">
        <SectionHead title="What I do" />
        <div role="tablist" aria-label="What I do" className="flex flex-col gap-1 md:flex-row md:flex-wrap md:gap-x-10">
          {pillars.map((x, i) => (
            <button
              key={x.name}
              role="tab"
              id={`tab-${x.name}`}
              aria-selected={i === active}
              aria-controls="pillar-panel"
              onClick={() => setActive(i)}
              onPointerEnter={() => setActive(i)}
              className={`text-left font-display text-[clamp(52px,7.4vw,120px)] font-semibold leading-[1.05] transition-colors duration-500 ${
                i === active ? "text-purple" : "text-ink/20 hover:text-ink/45"
              }`}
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
            className="mt-10 grid gap-10 bg-paper-2 p-[clamp(24px,4vw,48px)] md:grid-cols-[1.1fr_1fr]"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.45, ease }}
          >
            <div>
              <p className="h3">{p.line}</p>
              <ul className="mt-8 grid gap-3">
                {p.skills.map((s) => (
                  <li key={s} className="flex items-center gap-3">
                    <Star className="size-4 shrink-0 text-purple" />
                    {s}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="mb-4 text-[15px] text-muted">Where to see it</p>
              <ul className="grid gap-px bg-line">
                {p.projects.map((slug) => {
                  const pr = projects.find((q) => q.slug === slug)!;
                  return (
                    <li key={slug}>
                      <button
                        type="button"
                        onClick={() => onOpen(slug)}
                        data-peek={slug}
                        className="group flex w-full items-center justify-between gap-4 bg-card px-6 py-5 text-left transition-colors hover:bg-purple hover:text-purple-ink"
                      >
                        <span className="font-display text-xl font-medium">{pr.title}</span>
                        <span className="flex items-center gap-3 text-sm opacity-75">
                          {pr.kind}
                          <ArrowUpRightIcon size={16} aria-hidden="true" />
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

/* ---------- work ---------- */

export function NoirWork({
  onOpen,
  limit,
  showMore = true,
  title = "Work – Highlights",
  link,
}: {
  onOpen: (slug: string) => void;
  limit?: number;
  showMore?: boolean;
  title?: string;
  link?: { label: string; href: string };
}) {
  const featured = projects.filter((p) => p.featured).slice(0, limit);
  const more = projects.filter((p) => !p.featured);
  return (
    <section id="work" className="frame">
      <div className="rule band py-[120px]">
        <SectionHead title={title} link={link} />
        <div className="grid gap-8 md:grid-cols-2">
          {featured.map((p, i) => (
            <Rise key={p.slug} delay={(i % 2) * 0.08}>
              <Link to={`/work/${p.slug}`} onClick={() => onOpen(p.slug)} data-cursor="View" className="group block bg-paper-2 p-8 transition-colors duration-500 ease-out-expo hover:bg-purple">
                <div className="aspect-square overflow-hidden">
                  <div className="size-full transition-transform duration-[1200ms] ease-out-expo group-hover:scale-[1.05]">
                    <Poster title={p.title} kind={p.kind} palette={p.palette} shape={p.shape} cover={p.cover} />
                  </div>
                </div>
                <div className="flex items-center justify-between gap-4 pt-6">
                  <h3 className="h3 transition-colors duration-500 group-hover:text-purple-ink">{p.title}</h3>
                  <p className="font-display text-sm font-medium transition-colors duration-500 group-hover:text-purple-ink">/ {p.kind}</p>
                </div>
              </Link>
            </Rise>
          ))}
        </div>

        {showMore && (
          <>
            <h3 className="h3 mb-6 mt-24">More projects</h3>
            <ul id="more-work" className="grid gap-px bg-line md:grid-cols-2">
              {more.map((p) => (
                <li key={p.slug}>
                  <Link
                    to={`/work/${p.slug}`}
                    data-peek={p.slug}
                    className="group flex w-full items-center justify-between gap-6 bg-paper-2 px-8 py-7 text-left transition-colors hover:bg-card"
                  >
                    <span>
                      <span className="h3 block transition-colors group-hover:text-purple">{p.title}</span>
                      <span className="text-[15px] text-muted">{p.kind} / {p.status}</span>
                    </span>
                    <ArrowUpRightIcon size={22} className="shrink-0 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}

/* ---------- services marquee ---------- */

const rowA = ["Product design", "UI/UX", "Front-end development", "Brand identity", "Design systems"];
const rowB = ["Motion graphics", "Video editing", "Vibe coding", "Web apps", "Creative direction"];

export function Services() {
  const make = (items: string[]) => (
    <span className="flex shrink-0 items-center gap-12 pr-12">
      {items.map((t) => (
        <span key={t} className="flex items-center gap-6 whitespace-nowrap font-display text-[clamp(32px,3.4vw,48px)] font-medium">
          <Star className="size-9 text-muted" />
          {t}
        </span>
      ))}
    </span>
  );
  return (
    <div className="frame" aria-label="Services">
      <div className="rule space-y-8 overflow-hidden py-24">
        <div className="flex w-max animate-[marquee_40s_linear_infinite]">{make(rowA)}{make(rowA)}</div>
        <div className="flex w-max animate-[marquee-rev_40s_linear_infinite]">{make(rowB)}{make(rowB)}</div>
      </div>
    </div>
  );
}

/* ---------- approach ---------- */

const steps = [
  { t: "Understand the brief", d: "Users, goals and the real problem behind the request.", Icon: LightbulbIcon, offset: 0 },
  { t: "Structure the flow", d: "Journeys, information architecture and wireframes.", Icon: FlowArrowIcon, offset: 160 },
  { t: "Design and build", d: "The interface, then the working product in code.", Icon: PaintBrushIcon, offset: 64 },
  { t: "Launch with motion", d: "Test, refine, ship, and make the video that announces it.", Icon: RocketLaunchIcon, offset: 100 },
];

export function Approach() {
  return (
    <section className="frame">
      <div className="rule band py-[120px]">
        <SectionHead title="My Design Approach" link={{ label: "Contact Me", href: "/contact" }} />
        <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <motion.li
              key={s.t}
              className="flex min-h-[420px] flex-col justify-between bg-card p-10 lg:mt-[var(--o)] lg:min-h-[560px]"
              style={{ ["--o" as string]: `${s.offset}px` }}
              initial={{ opacity: 0, y: 80 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 1, delay: i * 0.08, ease }}
            >
              <span className="flex items-center justify-between">
                <span className="font-display text-lg">0{i + 1}/</span>
                <s.Icon size={26} weight="fill" className="text-purple" aria-hidden="true" />
              </span>
              <span>
                <h3 className="h3">{s.t}</h3>
                <p className="mt-4 text-[15px]">{s.d}</p>
              </span>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------- toolkit ---------- */

type Tool = { title: string; viewBox: string; body: string };

const si = (i: { title: string; hex: string; path: string }, title = i.title): Tool => {
  const mono = ["000000", "181717", "233A51"].includes(i.hex.toUpperCase());
  return { title, viewBox: "0 0 24 24", body: `<path d="${i.path}" fill="${mono ? "currentColor" : `#${i.hex}`}"/>` };
};
/* No public logo exists for these two in the icon sets used, so they get a simple monogram tile. */
const mono = (title: string, letters: string, bg: string, fg: string): Tool => ({
  title,
  viewBox: "0 0 24 24",
  body: `<rect width="24" height="24" rx="5" fill="${bg}"/><text x="12" y="16" text-anchor="middle" font-family="Manrope Variable, sans-serif" font-weight="800" font-size="10" fill="${fg}">${letters}</text>`,
});

const toolsLeft: Tool[] = [
  si(siFigma), si(siSketch), ...adobeLogos.slice(0, 2), si(siReact),
  si(siTypescript), si(siVite), si(siNextdotjs, "Next.js"), si(siGithub, "GitHub"), si(siClaude, "Claude Code"),
];
const toolsRight: Tool[] = [
  ...adobeLogos.slice(2), si(siDavinciresolve, "DaVinci Resolve"), mono("CapCut", "CC", "#000000", "#ffffff"), mono("Remotion", "R", "#0B84F3", "#ffffff"),
  si(siSupabase), si(siVercel), si(siCloudflare), si(siShopify), si(siWordpress, "WordPress"),
];

function ToolTile({ tool }: { tool: Tool }) {
  return (
    <span tabIndex={0} aria-label={tool.title} className="group relative grid size-14 place-items-center outline-none">
      <motion.svg
        viewBox={tool.viewBox}
        className="size-10"
        aria-hidden="true"
        whileHover={{ y: -6, scale: 1.1 }}
        transition={{ type: "spring", stiffness: 300, damping: 18 }}
        dangerouslySetInnerHTML={{ __html: tool.body }}
      />
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 translate-y-1 whitespace-nowrap bg-ink px-3 py-1.5 text-[13px] text-paper opacity-0 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100"
      >
        {tool.title}
      </span>
    </span>
  );
}

export function Toolkit() {
  return (
    <section className="frame">
      <div className="rule band py-[120px] text-center">
        <Rise>
          <h2 className="h2">My toolkit, your advantage</h2>
          <p className="mt-4">The tools I design, build and edit with every week. Hover a logo to see its name.</p>
        </Rise>
        {/* Equal groups either side keep the logo dead centre */}
        <div className="mt-16 grid items-center gap-8 md:grid-cols-[1fr_auto_1fr] md:gap-10">
          <div className="order-2 grid grid-cols-5 justify-items-center gap-x-4 gap-y-6 md:order-1">
            {toolsLeft.map((t) => <ToolTile key={t.title} tool={t} />)}
          </div>
          <motion.span
            className="order-1 mx-auto grid size-[130px] place-items-center rounded-full bg-purple font-display text-6xl font-extrabold leading-none text-purple-ink md:order-2"
            initial={{ scale: 0.6, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 140, damping: 14 }}
            aria-hidden="true"
          >
            <span className="-mt-[0.08em]">b</span>
          </motion.span>
          <div className="order-3 grid grid-cols-5 justify-items-center gap-x-4 gap-y-6">
            {toolsRight.map((t) => <ToolTile key={t.title} tool={t} />)}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- timeline (pinned, scrolls sideways) ---------- */

const career = experience
  .map((e) => ({ ...e, year: e.when.replace("Since ", "").split("-")[0] }))
  .sort((a, b) => Number(a.year) - Number(b.year));

export const resumeUrl = `${import.meta.env.BASE_URL}Cyril-Adesegha-CV.pdf`;
const STEP = 400; // px between timeline entries (template spacing)
const TICK = 36; // px between ruler ticks

export function Timeline() {
  const wrap = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [dist, setDist] = useState(0);
  const [threshold, setThreshold] = useState(0); // track-space x where the accent starts
  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -dist]);
  const trackWidth = career.length * STEP;

  const update = (xv: number) => {
    if (!track.current) return;
    const pad = parseFloat(getComputedStyle(track.current).paddingLeft) || 0;
    const origin = track.current.getBoundingClientRect().left - xv + pad; // first entry, without the pan
    setThreshold(window.innerWidth * 0.35 - origin - xv);
  };
  useMotionValueEvent(x, "change", update);

  useLayoutEffect(() => {
    const measure = () => {
      if (!track.current) return;
      setDist(Math.max(0, track.current.scrollWidth - window.innerWidth + 200));
      update(x.get());
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (track.current) ro.observe(track.current);
    window.addEventListener("resize", measure);
    return () => { ro.disconnect(); window.removeEventListener("resize", measure); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const ticks = (color: string) =>
    `repeating-linear-gradient(to right, ${color} 0 1px, transparent 1px ${TICK}px)`;

  return (
    <section id="experience" className="frame">
      {/* Mobile heading */}
      <div className="rule band pt-[120px] md:hidden">
        <SectionHead title="A Timeline of Creativity" link={{ label: "My Resume", href: resumeUrl, newTab: true }} />
      </div>
      <div className="rule hidden md:block" aria-hidden="true" />

      {/* Desktop: pinned, pans sideways. Entries right of the playhead light up in the accent. */}
      <div ref={wrap} className="relative hidden md:block" style={{ height: `calc(100vh + ${dist}px)` }}>
        <div className="sticky top-0 flex h-screen flex-col overflow-hidden pt-[120px]">
          <div className="band">
            <SectionHead title="A Timeline of Creativity" link={{ label: "My Resume", href: resumeUrl, newTab: true }} />
          </div>
          <div className="flex flex-1 items-center pb-[8vh]">
          <motion.div ref={track} className="band relative" style={{ x, width: `calc(${trackWidth}px + 2 * clamp(20px, 5.8vw, 84px))` }}>
            <div className="flex">
              {career.map((c, i) => {
                const active = i * STEP >= threshold;
                return (
                  <div key={c.org} className="relative h-[262px] shrink-0" style={{ width: STEP }}>
                    <span
                      className={`inline-flex items-center gap-2 rounded-full px-4 py-2 font-display text-base font-medium transition-colors duration-500 ${
                        active ? "bg-purple text-purple-ink" : "bg-muted text-paper"
                      }`}
                    >
                      <span className="size-1 rounded-full bg-current" aria-hidden="true" />
                      {c.year}
                    </span>
                    <h3 className={`h3 mt-4 transition-colors duration-500 ${active ? "text-purple" : ""}`}>{c.org}</h3>
                    <p className={`mt-1 transition-colors duration-500 ${active ? "text-purple" : ""}`}>{c.role}</p>
                    <span
                      className={`absolute bottom-0 left-0 top-[136px] w-px transition-colors duration-500 ${active ? "bg-purple/60" : "bg-line"}`}
                      aria-hidden="true"
                    />
                  </div>
                );
              })}
            </div>
            {/* Ruler: muted ticks, with the accent ticks revealed from the playhead onward */}
            <div className="relative mt-0 h-8" style={{ width: trackWidth }} aria-hidden="true">
              <div className="absolute inset-0" style={{ backgroundImage: ticks("var(--line)") }} />
              <div
                className="absolute inset-y-0 right-0"
                style={{
                  left: Math.max(0, Math.min(trackWidth, Math.ceil(threshold / TICK) * TICK)),
                  backgroundImage: ticks("var(--purple)"),
                }}
              />
            </div>
          </motion.div>
          </div>
        </div>
      </div>

      {/* Mobile: vertical list */}
      <ol className="band grid gap-10 border-l border-line pb-24 md:hidden">
        {career.map((c) => (
          <li key={c.org}>
            <span className="inline-flex items-center gap-2 rounded-full bg-purple px-4 py-2 font-display text-base font-medium text-purple-ink">
              <span className="size-1 rounded-full bg-current" aria-hidden="true" />
              {c.year}
            </span>
            <h3 className="h3 mt-4">{c.org}</h3>
            <p className="mt-1">{c.role}</p>
            <p className="mt-2 text-[15px] text-muted">{c.what}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ---------- motion reels ---------- */

export function MotionReels({ onPlay }: { onPlay: (r: Reel) => void }) {
  return (
    <section id="reels" className="frame">
      <div className="rule band py-[120px]">
        <SectionHead title="Motion & Reels" />
        <div className="-mx-[clamp(20px,5.8vw,84px)] flex snap-x snap-mandatory gap-6 overflow-x-auto px-[clamp(20px,5.8vw,84px)] pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {reels.map((r) => (
            <button key={r.title} type="button" onClick={() => onPlay(r)} data-cursor="Play" className="group w-[260px] shrink-0 snap-start bg-paper-2 p-4 text-left md:w-[300px]">
              <span className="relative block aspect-[9/16] overflow-hidden">
                <span className="block size-full transition-transform duration-700 ease-out-expo group-hover:scale-105"><ReelFace reel={r} /></span>
                <span className="absolute right-3 top-3 grid size-12 place-items-center bg-purple text-purple-ink"><PlayIcon size={18} weight="fill" aria-hidden="true" /></span>
              </span>
              <span className="flex items-center justify-between pt-4">
                <span className="font-display text-xl font-medium">{r.client}</span>
                <CubeIcon size={18} className="text-muted" aria-hidden="true" />
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- FAQ ---------- */

const faqs = [
  ["What do you work on?", "Product and UI/UX design, front-end builds in React and TypeScript, brand identities and campaigns, and motion: video editing, explainers and reels."],
  ["Are you available?", "Yes. I take freelance and contract work, remotely, worldwide. I’m based in Nigeria (GMT+1) and I’m open to remote full-time UI/UX and graphic design roles."],
  ["Can you design and build the same product?", "Yes. I design in Figma and build in React, TypeScript, Supabase and Vercel, so the handoff happens inside one head."],
  ["How do you use AI in your work?", "As a tool, not a replacement. I use AI-assisted coding to move from idea to working prototype faster, and I test AI editing tools on real projects, keeping the judgment calls myself."],
  ["What tools do you use?", "Figma, Adobe XD, Photoshop, Illustrator, After Effects, Premiere Pro, DaVinci Resolve, CapCut, Remotion, React, Next.js, Vite, Supabase, Vercel and Cloudflare."],
  ["How do we start?", "Email me with what you are building and when you need it. I reply with questions, a plan and a timeline."],
];

export function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <section className="frame">
      <div className="rule band py-[120px]">
        <Rise className="mx-auto max-w-[860px] text-center">
          <h2 className="h2">Let’s Clear Things Up</h2>
          <p className="mt-4">Quick answers about how I work and what I do.</p>
        </Rise>
        <div className="mx-auto mt-14 grid max-w-[860px] gap-4">
          {faqs.map(([q, a], i) => {
            const isOpen = open === i;
            return (
              <div key={q} className="bg-paper-2">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-${i}`}
                  onClick={() => setOpen(isOpen ? -1 : i)}
                  className="flex w-full items-center gap-4 p-8 text-left md:px-10"
                >
                  <span className="font-display text-2xl font-medium text-muted/50">0{i + 1}.</span>
                  <span className="flex-1 font-display text-[clamp(19px,1.8vw,24px)] font-medium">{q}</span>
                  <CaretDownIcon size={22} className={`shrink-0 transition-transform duration-500 ${isOpen ? "rotate-180 text-purple" : ""}`} aria-hidden="true" />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`faq-${i}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.45, ease }}
                      className="overflow-hidden"
                    >
                      <p className="px-8 pb-8 md:pl-[94px] md:pr-10">{a}</p>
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

/* ---------- footer (Noirspace layout) ---------- */

function FooterLink({ to, label, external = false }: { to: string; label: string; external?: boolean }) {
  const cls = "group flex items-center justify-between border-b border-dashed border-line py-4 uppercase";
  const inner = (
    <>
      <Roll text={label} />
      <ArrowUpRightIcon size={18} className="transition-transform duration-500 ease-out-expo group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-purple" aria-hidden="true" />
    </>
  );
  return external ? (
    <a href={to} target="_blank" rel="noopener noreferrer" className={cls}>{inner}</a>
  ) : to.startsWith("mailto:") ? (
    <a href={to} className={cls}>{inner}</a>
  ) : (
    <Link to={to} className={cls}>{inner}</Link>
  );
}

const social: { label: string; url: string; icon: { path: string; hex: string } }[] = [
  { label: "Behance (product & UI)", url: "https://behance.net/bascocreative", icon: siBehance },
  { label: "GitHub", url: "https://github.com/kingbasco", icon: siGithub },
  { label: "Behance (brand & graphics)", url: "https://behance.net/kingbasco", icon: siBehance },
  { label: "Instagram showreel", url: "https://www.instagram.com/reel/DgMu4UVxxKb/", icon: siInstagram },
];

export function NoirFooter() {
  const [from, setFrom] = useState("");
  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const body = `Hi Basco,%0D%0A%0D%0AI'd like to talk about a project. You can reach me at ${encodeURIComponent(from)}.`;
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent("Project enquiry")}&body=${body}`;
  };
  return (
    <footer className="frame">
      <div className="rule band grid grid-cols-1 gap-14 py-[84px] lg:grid-cols-[0.9fr_1.1fr]">
        <div className="min-w-0">
          <p className="font-display text-xl">Basco © 2026</p>
          <p className="mt-4 max-w-[44ch]">
            Designing products, building them in code and making the motion that launches them. If your product has friction instead of
            flow, drop me a line and let’s make something that just works.
          </p>
          <form onSubmit={send} className="mt-8 flex max-w-[460px] gap-2">
            <label htmlFor="footer-email" className="sr-only">Your email</label>
            <input
              id="footer-email"
              type="email"
              required
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              placeholder="sample@company.com"
              className="min-h-14 min-w-0 flex-1 bg-paper-2 px-4 text-base text-ink placeholder:text-muted focus:outline-2 focus:outline-purple"
            />
            <button type="submit" className="btn btn-accent shrink-0 px-8"><BtnInner arrow={false}>Submit</BtnInner></button>
          </form>
          <p className="mt-2 text-[13px] text-muted">Opens your email app with a message to me.</p>
        </div>
        <div className="grid min-w-0 grid-cols-2 gap-x-4 self-start sm:gap-x-8 [&>*]:min-w-0">
          <div>
            <FooterLink to="/work" label="Works" />
            <FooterLink to="/blog" label="Blog" />
            <FooterLink to="/about" label="About" />
            <FooterLink to="/contact" label="Contact" />
          </div>
          <div>
            <FooterLink to={`mailto:${site.email}`} label="Email me" />
            <FooterLink to={resumeUrl} label="Resume" external />
            <FooterLink to="https://github.com/kingbasco" label="GitHub" external />
            <FooterLink to="https://behance.net/bascocreative" label="Behance" external />
          </div>
        </div>
      </div>

      <div className="rule grid items-stretch md:grid-cols-[1fr_auto]">
        <div className="band py-8">
          <p className="font-display text-xl">Contact me:</p>
          <a href={`mailto:${site.email}`} className="font-display text-xl transition-colors hover:text-purple">{site.email}</a>
        </div>
        <ul className="flex min-w-0 border-t border-line md:border-t-0">
          {social.map((s) => (
            <li key={s.label} className="min-w-0 flex-1 border-l border-line first:border-l-0 md:flex-none md:first:border-l">
              <a
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.label}
                title={s.label}
                className="grid h-full min-h-[96px] place-items-center px-4 transition-colors sm:px-8 duration-300 hover:bg-purple hover:text-purple-ink"
              >
                <svg viewBox="0 0 24 24" className="size-9" aria-hidden="true"><path d={s.icon.path} fill="currentColor" /></svg>
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div className="rule band py-[72px]">
        <Link to="/" aria-label="Basco, home" className="group flex items-center gap-[3vw]">
          <span className="grid aspect-square w-[clamp(60px,15.4vw,252px)] shrink-0 place-items-center bg-purple font-display text-[clamp(44px,11vw,180px)] font-extrabold leading-none text-purple-ink transition-transform duration-700 ease-out-expo group-hover:-rotate-6">
            <span className="-mt-[0.1em]">b</span>
          </span>
          <span className="font-display text-[clamp(80px,22vw,360px)] font-semibold leading-[0.85] tracking-[-0.04em] text-muted">Basco</span>
        </Link>
      </div>

      <div className="rule band flex flex-wrap items-center justify-between gap-4 py-6">
        <span className="grid size-8 place-items-center bg-purple font-display text-lg font-extrabold text-purple-ink" aria-hidden="true">b</span>
        <p className="text-[15px]">Built by Basco 2026. Layout from the Noirspace template by nxson.</p>
      </div>
    </footer>
  );
}
