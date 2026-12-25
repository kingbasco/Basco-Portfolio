/* The home page sections. */
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  PlusIcon,
  PlayIcon,
  SealCheckIcon,
  GithubLogoIcon,
  MoonIcon,
  SunIcon,
  SpeakerHighIcon,
  ArrowLeftIcon,
  CheckIcon,
  LightningIcon,
  QuotesIcon,
  SpeakerSlashIcon,
} from "@phosphor-icons/react";
import {
  AnimatePresence,
  motion,
  animate,
  useAnimationFrame,
  useInView,
  useReducedMotion,
  useMotionValueEvent,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";
import { BtnInner, Roll, WaveLines } from "./fx";
import { BascoIcon, BascoLogo } from "./Brand";
import { asset, content, credits, experience, projects, reels, resumeUrl, site, testimonials } from "../content";
import { SocialIcon, stepIcons, toolCatalog, type Tool } from "../catalog";
import type { Reel } from "../types";
import { Magnetic } from "./Cursor";
import { Poster } from "./Poster";
import { FieldCanvas, PlayFloat, defaultPlay, useThemeState, type Play } from "./HeroPlay";
import { ReelFace } from "./Reels";
import { onSoundChange, setSound, soundOn, tick } from "../lib/tick";
import { sendMessage } from "../lib/contact";
import { Centred, useCentered } from "./Motion";
import { LoopClip } from "./VideoPlayer";
import { BadgeHat, FairyLights, Snow, greeting } from "./Christmas";

const ease = [0.16, 1, 0.3, 1] as const;

/* ---------- shared bits ---------- */

/** The 4-point star used across the site. */
export function Star({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
      <path d="M12 2c.6 4.9 3.1 7.4 10 10-6.9 2.6-9.4 5.1-10 10-.6-4.9-3.1-7.4-10-10 6.9-2.6 9.4-5.1 10-10Z" />
    </svg>
  );
}

function Logo() {
  return (
    <Link to="/" className="flex items-center" aria-label="Basco Creative, home">
      {site.logo ? <img src={asset(site.logo)} alt={site.name} className="h-7 w-auto md:h-8" /> : <BascoLogo className="h-7 w-auto md:h-8" />}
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

/** Link that routes inside the site for "/paths" and opens everything else (URLs, email, the resume) normally. */
export function SmartLink({ to, className, children }: { to: string; className?: string; children: ReactNode }) {
  const href = to === "resume" ? resumeUrl : to;
  if (href.startsWith("/") && !href.startsWith("//")) return <Link to={href} className={className}>{children}</Link>;
  const ext = /^https?:/.test(href) || href === resumeUrl;
  return <a href={href} className={className} {...(ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{children}</a>;
}

/* ---------- theme toggle ---------- */


function ThemeToggle() {
  const [theme, setTheme] = useThemeState();
  const flip = () => setTheme(theme === "dark" ? "light" : "dark");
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
              <Link to="/contact" aria-label={content.nav.cta} className="btn btn-accent size-12 min-h-12 p-0 text-[15px] sm:size-auto sm:px-5 md:min-h-14 md:px-6">
                <BtnInner><span className="hidden sm:inline">{content.nav.cta}</span></BtnInner>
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
      <FairyLights />
    </motion.header>
  );
}

/* ---------- hero ---------- */


const WAVE_GAP = [124, 104, 80, 64, 50];
export function NoirHero({ ready, onPlayReel }: { ready: boolean; onPlayReel: () => void }) {
  const area = useRef<HTMLElement>(null);
  const [play, setPlay] = useState<Play>(defaultPlay);
  const set = (p: Partial<Play>) => setPlay((v) => ({ ...v, ...p }));
  const on = content.hero.playground?.enabled !== false;
  return (
    <section ref={area} id="top" className="frame relative overflow-hidden pt-[136px] lg:pt-[92px]">
      {play.mode === "lines" ? <WaveLines gapX={WAVE_GAP[play.density - 1]} strength={play.pull / 60} pulse={play.pulse} /> : <FieldCanvas play={play} />}
      <Snow />
      {on && ready && <PlayFloat play={play} set={set} area={area} />}
      <div className="band relative grid items-center gap-14 pb-24 pt-16 lg:min-h-[860px] lg:grid-cols-[1.15fr_0.85fr] lg:pt-0">
        <div data-hero-copy>
          {greeting && (
            <motion.p className="mb-5 flex items-center gap-3" initial={{ opacity: 0 }} animate={ready ? { opacity: 1 } : {}} transition={{ duration: 0.9, ease }}>
              <Star className="size-5 shrink-0 fill-[#f2b632] text-[#f2b632]" /> {greeting}
            </motion.p>
          )}
          <h1 className="font-dot text-[clamp(52px,7vw,96px)] font-[600] leading-[1.05] tracking-[-0.01em] [font-variation-settings:'ROND'_100]">
            <span className="sr-only">{site.name} ({site.alias}), {site.title}. </span>
            {content.hero.lines.map((l, i) => (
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
            <p className="mt-6 max-w-[46ch]">{content.hero.intro}</p>
            <div className="mt-12 flex flex-wrap gap-4">
              <Magnetic strength={0.2}>
                <SmartLink to={content.hero.primary.href} className="btn btn-accent"><BtnInner>{content.hero.primary.label}</BtnInner></SmartLink>
              </Magnetic>
              <Magnetic strength={0.2}>
                <SmartLink to={content.hero.secondary.href} className="btn btn-dark"><BtnInner>{content.hero.secondary.label}</BtnInner></SmartLink>
              </Magnetic>
            </div>
            <div className="mt-12 flex flex-wrap items-center gap-x-12 gap-y-6">
              <div className="flex items-center gap-4">
                <div className="flex -space-x-3" aria-hidden="true">
                  {content.hero.stat.avatars.map((a, i) => (
                    <span key={i} className="grid size-11 place-items-center rounded-full border-2 border-paper font-display text-xs font-bold text-white" style={{ background: a.color }}>
                      {a.initials}
                    </span>
                  ))}
                </div>
                <div>
                  <p className="font-display text-2xl font-medium">{content.hero.stat.value}</p>
                  <p>{content.hero.stat.label}</p>
                </div>
              </div>
              {content.hero.github.url && (
                <a href={content.hero.github.url} target="_blank" rel="noopener noreferrer" className="group">
                  <p className="flex items-center gap-2 font-display text-2xl font-medium"><GithubLogoIcon size={26} weight="fill" aria-hidden="true" /> {content.hero.github.handle}</p>
                  <p className="transition-colors group-hover:text-purple">{content.hero.github.label}</p>
                </a>
              )}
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
      data-hero-badge
      className="relative mx-auto w-full max-w-[400px] lg:-mt-24"
      style={{ rotate: rot, transformOrigin: "50% -120px" }}
      initial={{ y: -500 }}
      animate={ready ? { y: 0 } : {}}
      transition={{ type: "spring", stiffness: 70, damping: 11, delay: 0.2 }}
    >
      <div className="mx-auto h-[110px] w-[64px] bg-[#1c1c1c]" aria-hidden="true" />
      <div className="mx-auto -mt-3 h-6 w-[78px] rounded-sm bg-[#2a2a2a] shadow-[inset_0_-4px_0_#111]" aria-hidden="true" />
      <div className="mx-auto h-8 w-3 bg-[#2a2a2a]" aria-hidden="true" />
      <BadgeHat />
      <button
        type="button"
        onClick={onPlay}
        data-cursor="Play"
        aria-label="Play showreel"
        className="block w-full overflow-hidden rounded-xl bg-white text-left text-[#121212] shadow-[0_40px_80px_-20px_rgb(0_0_0/0.8)]"
      >
        <span className="relative block aspect-[4/3.3] bg-[#1d1430]">
          {photo ? (
            <img fetchPriority="high" src={asset(site.portrait)} alt={site.name} className="size-full object-cover" style={{ objectPosition: `50% ${Number(site.portraitY ?? 50) || 0}%` }} onError={() => setPhoto(false)} />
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
              <span className="block font-display text-[clamp(24px,2.2vw,32px)] font-medium leading-tight">{content.hero.badge.name}</span>
              <span className="block text-[15px]">{content.hero.badge.role}</span>
            </span>
            <span className="mt-2 flex items-center gap-1.5 whitespace-nowrap text-[15px] text-purple">
              <span className="size-2 rounded-full bg-purple" aria-hidden="true" /> {content.hero.badge.status}
            </span>
          </span>
          <span className="mt-5 flex items-end justify-between">
            <span className="font-display text-2xl italic">{content.hero.badge.aka}</span>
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
      <div id="clients" className="rule overflow-hidden py-9" aria-label="Clients and collaborators">
        <div className="flex w-max animate-[marquee_60s_linear_infinite]">{row}{row}</div>
      </div>
    </div>
  );
}

/* ---------- what I do (Design / Build / Create) ---------- */

/* ---------- work ---------- */

export function NoirWork({
  onOpen,
  limit,
  showMore = true,
  title = content.work.title,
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
              <Centred>
              <Link to={`/work/${p.slug}`} onClick={() => onOpen(p.slug)} data-cursor="View" className="block bg-paper-2 p-8 transition-colors duration-500 ease-out-expo group-hover:bg-purple">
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
              </Centred>
            </Rise>
          ))}
        </div>

        {showMore && (
          <>
            <h3 className="h3 mb-6 mt-24">{content.work.moreTitle}</h3>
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

const rowA = content.services.rowA;
const rowB = content.services.rowB;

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
    <div id="services" className="frame" aria-label="Services">
      <div className="rule space-y-8 overflow-hidden py-24">
        <div className="flex w-max animate-[marquee_40s_linear_infinite]">{make(rowA)}{make(rowA)}</div>
        <div className="flex w-max animate-[marquee-rev_40s_linear_infinite]">{make(rowB)}{make(rowB)}</div>
      </div>
    </div>
  );
}

/* ---------- approach ---------- */

const offsets = [0, 160, 64, 100];
const steps = content.approach.steps.map((x, i) => ({ t: x.title, d: x.text, Icon: stepIcons[x.icon] ?? stepIcons.lightbulb, offset: offsets[i % 4] }));

/* One approach card: tilts toward the pointer, a spotlight follows it, the icon wakes up and a progress line fills. */
function ApproachCard({ s, i }: { s: (typeof steps)[number]; i: number }) {
  const [cref, centred] = useCentered<HTMLDivElement>();
  const ref = useRef<HTMLDivElement>(null);
  const rx = useSpring(0, { stiffness: 200, damping: 20 });
  const ry = useSpring(0, { stiffness: 200, damping: 20 });
  const move = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    rx.set((0.5 - py) * 10);
    ry.set((px - 0.5) * 12);
    el.style.setProperty("--mx", `${px * 100}%`);
    el.style.setProperty("--my", `${py * 100}%`);
  };
  const leave = () => { rx.set(0); ry.set(0); };
  return (
    <div ref={cref} className="group h-full" data-on={centred || undefined}>
    <motion.div
      ref={ref}
      onPointerMove={move}
      onPointerLeave={leave}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}
      className="approach-card relative flex h-full min-h-[420px] flex-col justify-between overflow-hidden bg-card p-10 lg:min-h-[560px]"
    >
      <span className="approach-glow pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100" aria-hidden="true" />
      <span className="relative flex items-center justify-between">
        <span className="font-display text-lg">
          <span className="inline-block transition-transform duration-500 ease-out-expo group-hover:-translate-y-0.5">0{i + 1}</span>
          <span className="text-muted">/</span>
        </span>
        <span className="grid size-14 place-items-center rounded-full bg-paper-2 text-purple transition-all duration-500 ease-out-expo group-hover:rotate-[-12deg] group-hover:scale-110 group-hover:bg-purple group-hover:text-purple-ink">
          <s.Icon size={26} weight="fill" aria-hidden="true" />
        </span>
      </span>
      <span className="relative">
        <h3 className="h3 transition-transform duration-500 ease-out-expo group-hover:-translate-y-1">{s.t}</h3>
        <p className="mt-4 text-[15px]">{s.d}</p>
        <span className="mt-8 block h-px w-full bg-line" aria-hidden="true">
          <span className="block h-px w-full origin-left scale-x-0 bg-purple transition-transform duration-700 ease-out-expo group-hover:scale-x-100" />
        </span>
      </span>
    </motion.div>
    </div>
  );
}

export function Approach() {
  const sec = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: sec, offset: ["start end", "end start"] });
  // Cards drift at slightly different speeds while scrolling past, so the staircase breathes.
  const y0 = useTransform(scrollYProgress, [0, 1], [40, -40]);
  const y1 = useTransform(scrollYProgress, [0, 1], [90, -90]);
  const y2 = useTransform(scrollYProgress, [0, 1], [20, -20]);
  const y3 = useTransform(scrollYProgress, [0, 1], [70, -70]);
  const ys = [y0, y1, y2, y3];
  return (
    <section ref={sec} id="approach" className="frame">
      <div className="rule band py-[120px]">
        <SectionHead title={content.approach.title} link={content.approach.link ? { label: content.approach.link, href: "/contact" } : undefined} />
        <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <motion.li
              key={s.t}
              className="lg:mt-[var(--o)]"
              style={{ ["--o" as string]: `${s.offset}px` }}
              initial={{ opacity: 0, y: 80, rotate: i % 2 ? 3 : -3 }}
              whileInView={{ opacity: 1, y: 0, rotate: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 1.1, delay: i * 0.1, ease }}
            >
              <motion.div style={{ y: ys[i] }} className="h-full max-lg:!transform-none">
                <ApproachCard s={s} i={i} />
              </motion.div>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------- toolkit ---------- */

/* Each entry is a built-in logo by name, or an uploaded image. Unknown names show as a monogram. */
const toTool = (t: { name: string; image?: string }): Tool & { image?: string } =>
  t.image
    ? { title: t.name, viewBox: "0 0 24 24", body: "", image: t.image }
    : toolCatalog[t.name] ?? {
        title: t.name,
        viewBox: "0 0 24 24",
        body: `<rect width="24" height="24" rx="5" fill="currentColor" opacity=".15"/><text x="12" y="16" text-anchor="middle" font-family="Manrope Variable, sans-serif" font-weight="800" font-size="10" fill="currentColor">${t.name.slice(0, 2)}</text>`,
      };
const toolsLeft = content.toolkit.left.map(toTool);
const toolsRight = content.toolkit.right.map(toTool);

function ToolTile({ tool, i, side, onHover }: { tool: Tool & { image?: string }; i: number; side: 1 | -1; onHover: (el: HTMLElement | null, t?: string) => void }) {
  const col = i % 5;
  // tiles fly out from the logo in the middle, nearest columns first
  const fromCentre = side === 1 ? col : 4 - col;
  return (
    <motion.span
      tabIndex={0}
      aria-label={tool.title}
      className="group relative grid size-14 place-items-center outline-none"
      initial={{ opacity: 0, x: -side * (80 + fromCentre * 60), scale: 0.3 }}
      whileInView={{ opacity: 1, x: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ type: "spring", stiffness: 120, damping: 16, delay: 0.15 + fromCentre * 0.07 + Math.floor(i / 5) * 0.05 }}
      onPointerEnter={(e) => onHover(e.currentTarget, tool.title)}
      onPointerLeave={() => onHover(null)}
      onFocus={(e) => onHover(e.currentTarget, tool.title)}
      onBlur={() => onHover(null)}
    >
      <span className="tool-float grid size-14 place-items-center" style={{ animationDelay: `${(i * 0.37) % 3}s` }}>
        <span className="absolute inset-0 scale-75 rounded-2xl bg-card opacity-0 transition-all duration-300 ease-out-expo group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100" aria-hidden="true" />
        {tool.image ? (
          <motion.img
            src={asset(tool.image)}
            alt=""
            className="relative size-10 object-contain"
            whileHover={{ y: -6, scale: 1.15, rotate: side * 6 }}
            transition={{ type: "spring", stiffness: 300, damping: 14 }}
          />
        ) : (
          <motion.svg
            viewBox={tool.viewBox}
            className="relative size-10"
            aria-hidden="true"
            whileHover={{ y: -6, scale: 1.15, rotate: side * 6 }}
            transition={{ type: "spring", stiffness: 300, damping: 14 }}
            dangerouslySetInnerHTML={{ __html: tool.body }}
          />
        )}
      </span>
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 translate-y-1 whitespace-nowrap bg-ink px-3 py-1.5 text-[13px] text-paper opacity-0 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100"
      >
        {tool.title}
      </span>
    </motion.span>
  );
}

export function Toolkit() {
  const box = useRef<HTMLDivElement>(null);
  const hub = useRef<HTMLSpanElement>(null);
  const [link, setLink] = useState<{ d: string; name: string } | null>(null);
  const [pulse, setPulse] = useState(0);

  // Hovering a logo draws a live wire from it into the logo in the middle, which pulses.
  const onHover = (el: HTMLElement | null, name?: string) => {
    if (!el || !box.current || !hub.current || window.innerWidth < 768) return setLink(null);
    const b = box.current.getBoundingClientRect();
    const a = el.getBoundingClientRect();
    const h = hub.current.getBoundingClientRect();
    const x1 = a.left + a.width / 2 - b.left;
    const y1 = a.top + a.height / 2 - b.top;
    const x2 = h.left + h.width / 2 - b.left;
    const y2 = h.top + h.height / 2 - b.top;
    const mx = (x1 + x2) / 2;
    setLink({ d: `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`, name: name ?? "" });
    setPulse((p) => p + 1);
  };

  return (
    <section id="toolkit" className="frame">
      <div className="rule band py-[120px] text-center">
        <Rise>
          <h2 className="h2">{content.toolkit.title}</h2>
          <p className="mt-4">{content.toolkit.intro}</p>
        </Rise>
        {/* Equal groups either side keep the logo dead centre */}
        <div ref={box} className="relative mt-16 grid items-center gap-8 md:grid-cols-[1fr_auto_1fr] md:gap-10">
          <svg className="pointer-events-none absolute inset-0 size-full overflow-visible" aria-hidden="true">
            <AnimatePresence>
              {link && (
                <motion.path
                  key={link.d}
                  d={link.d}
                  fill="none"
                  stroke="var(--purple)"
                  strokeWidth="1.5"
                  strokeDasharray="4 6"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1, strokeDashoffset: [0, -40] }}
                  exit={{ opacity: 0 }}
                  transition={{ pathLength: { duration: 0.45, ease }, opacity: { duration: 0.2 }, strokeDashoffset: { duration: 1.2, repeat: Infinity, ease: "linear" } }}
                />
              )}
            </AnimatePresence>
          </svg>
          <div className="order-2 grid grid-cols-5 justify-items-center gap-x-4 gap-y-6 md:order-1">
            {toolsLeft.map((t, i) => <ToolTile key={`${t.title}-${i}`} tool={t} i={i} side={-1} onHover={onHover} />)}
          </div>
          <span ref={hub} className="relative order-1 mx-auto grid size-[130px] place-items-center md:order-2" aria-hidden="true">
            {/* radar ripples */}
            {[0, 1, 2].map((k) => (
              <span key={k} className="tool-ripple absolute inset-0 rounded-full border border-purple" style={{ animationDelay: `${k * 1.1}s` }} />
            ))}
            {/* slow orbit */}
            <span className="tool-orbit absolute -inset-5 rounded-full border border-dashed border-line-strong">
              <span className="absolute -top-1 left-1/2 size-2 -translate-x-1/2 rounded-full bg-purple" />
            </span>
            <motion.span
              key={pulse}
              className="relative grid size-[130px] place-items-center rounded-full bg-purple text-purple-ink"
              initial={pulse ? { scale: 1.1 } : { scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              whileInView={pulse ? undefined : { scale: 1, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ type: "spring", stiffness: 180, damping: 12 }}
            >
              {site.icon ? <img src={asset(site.icon)} alt="" className="h-[62px] w-auto" /> : <BascoIcon mono className="h-[62px] w-auto" />}
            </motion.span>
            <AnimatePresence>
              {link && (
                <motion.span
                  key={link.name}
                  className="absolute top-full mt-8 whitespace-nowrap font-mono text-[13px] uppercase tracking-[0.04em] text-purple"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                >
                  + {link.name}
                </motion.span>
              )}
            </AnimatePresence>
          </span>
          <div className="order-3 grid grid-cols-5 justify-items-center gap-x-4 gap-y-6">
            {toolsRight.map((t, i) => <ToolTile key={`${t.title}-${i}`} tool={t} i={i} side={1} onHover={onHover} />)}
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

export { resumeUrl };
const STEP = 402; // px between timeline entries
const PER = 11; // notches per entry
const TICK = STEP / PER; // ruler notch spacing, so every entry sits on a notch

function SoundToggle() {
  const [on, setOn] = useState(soundOn());
  useEffect(() => onSoundChange(setOn), []);
  return (
    <button
      type="button"
      onClick={() => setSound(!on)}
      aria-pressed={on}
      className="inline-flex items-center gap-2 font-mono text-[13px] uppercase tracking-[0.04em] text-muted transition-colors hover:text-ink"
    >
      {on ? <SpeakerHighIcon size={16} aria-hidden="true" /> : <SpeakerSlashIcon size={16} aria-hidden="true" />}
      {on ? "Knob sound on" : "Knob sound off"}
    </button>
  );
}

function MobileEntry({ c }: { c: (typeof career)[number] }) {
  const [ref, on] = useCentered<HTMLLIElement>();
  return (
    <motion.li
      ref={ref}
      className="relative pl-8"
      initial={{ opacity: 0, x: 30 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.7, ease }}
    >
      <span className={`absolute -left-[7px] top-3 size-3.5 rounded-full border-2 transition-all duration-500 ${on ? "scale-125 border-purple bg-purple" : "border-line-strong bg-paper"}`} aria-hidden="true" />
      <span className={`inline-flex items-center gap-2 rounded-full px-4 py-2 font-display text-base font-medium transition-colors duration-500 ${on ? "bg-purple text-purple-ink" : "bg-muted text-paper"}`}>
        <span className="size-1 rounded-full bg-current" aria-hidden="true" />
        {c.year}
      </span>
      <h3 className={`h3 mt-4 transition-colors duration-500 ${on ? "text-purple" : ""}`}>{c.org}</h3>
      <p className="mt-1 font-mono text-[15px]">{c.role}</p>
      <p className="mt-2 text-[15px] text-muted">{c.what}</p>
    </motion.li>
  );
}

function MobileTimeline() {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 60%", "end 60%"] });
  return (
    <div className="band pb-24 md:hidden">
      <ol ref={ref} className="relative grid gap-12 border-l border-line">
        <motion.span className="absolute -left-px top-0 h-full w-0.5 origin-top bg-purple" style={{ scaleY: scrollYProgress }} aria-hidden="true" />
        {career.map((c, i) => <MobileEntry key={i} c={c} />)}
      </ol>
    </div>
  );
}

export function Timeline() {
  const wrap = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const notch = useRef<number | null>(null);
  const [dist, setDist] = useState(0);
  const [hover, setHover] = useState(-1);
  const ptr = useRef<{ x: number; y: number } | null>(null);
  const stage = useRef<HTMLDivElement>(null);

  // Which entry sits under the pointer: works while the pointer moves and while the track scrolls beneath it.
  const pick = (xv: number) => {
    const p = ptr.current;
    const t = track.current;
    const st = stage.current;
    if (!p || !t || !st) return setHover(-1);
    const sr = st.getBoundingClientRect();
    if (p.y < sr.top || p.y > sr.bottom || p.x < sr.left || p.x > sr.right) return setHover(-1);
    const pad = parseFloat(getComputedStyle(t).paddingLeft) || 0;
    const origin = t.getBoundingClientRect().left - xv + pad;
    const i = Math.floor((p.x - origin - xv) / STEP);
    setHover(i >= 0 && i < career.length ? i : -1);
  };
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      ptr.current = { x: e.clientX, y: e.clientY };
      pick(x.get());
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -dist]);
  const trackWidth = (career.length - 1) * STEP + 240;
  const notches = Math.floor(trackWidth / TICK) + 1;

  // Each notch that passes the middle of the screen clicks, like turning a tuning knob.
  useMotionValueEvent(x, "change", (xv) => {
    if (!track.current) return;
    const pad = parseFloat(getComputedStyle(track.current).paddingLeft) || 0;
    const origin = track.current.getBoundingClientRect().left - xv + pad;
    const n = Math.floor((window.innerWidth / 2 - origin - xv) / TICK);
    if (notch.current !== null && n !== notch.current && n >= 0 && n * TICK <= trackWidth) {
      tick(Math.round(n * TICK) % STEP < 2);
    }
    notch.current = n;
    pick(xv);
  });

  useLayoutEffect(() => {
    const measure = () => {
      if (!track.current) return;
      setDist(Math.max(0, track.current.scrollWidth - window.innerWidth + 120));
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (track.current) ro.observe(track.current);
    window.addEventListener("resize", measure);
    return () => { ro.disconnect(); window.removeEventListener("resize", measure); };
  }, []);

  return (
    <section id="experience" className="frame">
      {/* Mobile heading */}
      <div className="rule band pt-[120px] md:hidden">
        <SectionHead title={content.timeline.title} link={content.timeline.link ? { label: content.timeline.link, href: resumeUrl, newTab: true } : undefined} />
      </div>
      <div className="rule hidden md:block" aria-hidden="true" />

      {/* Desktop: the heading stays pinned while the ruler pans sideways under it. */}
      <div ref={wrap} className="relative hidden md:block" style={{ height: `calc(100vh + ${Math.round(dist * (career.length > 9 ? 0.6 : 1))}px)` }}>
        <div className="sticky top-0 flex h-screen flex-col overflow-hidden pt-[120px]">
          <div className="band">
            <SectionHead title={content.timeline.title} link={content.timeline.link ? { label: content.timeline.link, href: resumeUrl, newTab: true } : undefined} />
          </div>
          <div ref={stage} className="flex flex-1 items-center pb-[6vh]">
            <motion.div ref={track} className="band relative" style={{ x, width: `calc(${trackWidth}px + 2 * clamp(20px, 5.8vw, 84px))` }}>
              <ol className="relative flex">
                {career.map((c, i) => {
                  const on = hover === i;
                  return (
                    <li
                      key={i}
                      className="relative shrink-0 cursor-default pl-[6px]"
                      style={{ width: STEP }}
                    >
                      <span
                        className={`inline-flex items-center gap-2 rounded-full px-4 py-2 font-display text-base font-medium transition-colors duration-300 ${
                          on ? "bg-purple text-purple-ink" : "bg-muted text-paper"
                        }`}
                      >
                        <span className="size-1 rounded-full bg-current" aria-hidden="true" />
                        {c.year}
                      </span>
                      <h3 className={`h3 mt-4 transition-colors duration-300 ${on ? "text-purple" : ""}`}>{c.org}</h3>
                      <p className={`mt-1 font-mono text-[15px] transition-colors duration-300 ${on ? "text-purple" : ""}`}>{c.role}</p>
                      {/* connector: from under the entry down through the ruler */}
                      <span
                        className="absolute left-0 top-full h-[140px] w-px transition-opacity duration-300"
                        style={{ background: on ? "var(--purple)" : "linear-gradient(var(--paper), var(--line-strong))" }}
                        aria-hidden="true"
                      />
                    </li>
                  );
                })}
              </ol>
              {/* Ruler: the notches of the hovered entry light up one after another */}
              <div className="relative mt-[108px] h-8" style={{ width: trackWidth }} aria-hidden="true">
                {Array.from({ length: notches }, (_, n) => {
                  const seg = Math.floor(n / PER);
                  const lit = hover >= 0 && seg === hover && n % PER !== 0;
                  return (
                    <span
                      key={n}
                      className="absolute top-0 h-8 w-px"
                      style={{
                        left: n * TICK,
                        background: lit ? "var(--purple)" : "var(--line)",
                        transition: `background-color 0.25s ${lit ? (n % PER) * 0.03 : 0}s`,
                      }}
                    />
                  );
                })}
              </div>
            </motion.div>
          </div>
          <div className="band flex justify-end pb-8">
            <SoundToggle />
          </div>
        </div>
      </div>

      {/* Mobile: vertical list with a line that fills as you scroll; the entry in the middle lights up */}
      <MobileTimeline />
    </section>
  );
}

/* ---------- real stories (testimonials) ---------- */

function CountUp({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, to, { duration: 1.6, ease, onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [inView, to]);
  return <span ref={ref}>{n}{suffix}</span>;
}

const sinceYear = Number(site.since) || 2016;
const SLIDE_MS = 6500;

/* Big quote card that moves through the testimonials on its own. Pauses on hover or focus;
   each quote writes itself in word by word, and the avatars below double as progress and navigation. */
function QuoteCarousel() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const inView = useInView(box, { amount: 0.4 });
  const n = testimonials.length;
  const go = (k: number) => setI(((k % n) + n) % n);
  const running = inView && !paused && n > 1;
  const slideMs = Math.max(SLIDE_MS, testimonials[i].quote.split(" ").length * 280); // long quotes stay up longer

  useEffect(() => {
    if (!running) return;
    const id = window.setTimeout(() => go(i + 1), slideMs);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, running]);

  const t = testimonials[i];
  const words = t.quote.split(" ");
  const hue = (name: string) => [...name].reduce((a, c) => a + c.charCodeAt(0), 0) % 360;

  return (
    <motion.div
      ref={box}
      className="relative mt-4 overflow-hidden bg-purple p-[clamp(24px,3.4vw,44px)] text-purple-ink"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.9, ease }}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="What people say"
    >
      {/* big drifting quote mark in the background */}
      <motion.span
        key={`q${i}`}
        className="pointer-events-none absolute -right-6 -top-10 opacity-10"
        initial={reduce ? false : { rotate: -20, scale: 0.7, opacity: 0 }}
        animate={{ rotate: 0, scale: 1, opacity: 0.1 }}
        transition={{ type: "spring", stiffness: 90, damping: 14 }}
        aria-hidden="true"
      >
        <QuotesIcon size={320} weight="fill" />
      </motion.span>

      <div className="relative flex items-start justify-between gap-4">
        <QuotesIcon size={56} weight="fill" aria-hidden="true" />
        <span className="font-mono text-[13px] tabular-nums opacity-80">
          {String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
        </span>
      </div>

      <div className="relative min-h-[clamp(180px,16vw,220px)]" aria-live={running ? "off" : "polite"}>
        <AnimatePresence mode="wait">
          <motion.figure key={i} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.35 }}>
            <blockquote className="mt-12 max-w-[56ch] font-display text-[clamp(20px,1.9vw,28px)] leading-snug">
              {words.map((w, k) => (
                <motion.span
                  key={k}
                  className="inline-block whitespace-pre"
                  initial={reduce ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 + k * 0.025, ease }}
                >
                  {w + (k < words.length - 1 ? " " : "")}
                </motion.span>
              ))}
            </blockquote>
            <motion.figcaption
              className="mt-6 flex items-center gap-3"
              initial={reduce ? false : { opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.25 + words.length * 0.025, ease }}
            >
              <span>
                <span className="block font-display text-lg">{t.name}</span>
                <span className="block text-sm opacity-80">{t.role}</span>
              </span>
              {t.sample && <span className="ml-2 border border-current px-2 py-0.5 font-mono text-[11px] uppercase opacity-70">Sample</span>}
            </motion.figcaption>
          </motion.figure>
        </AnimatePresence>
      </div>

      {/* avatars: pick a story; the active one shows how long until the next */}
      <div className="relative mt-10 flex flex-wrap items-center gap-3">
        {testimonials.map((p, k) => {
          const on = k === i;
          return (
            <button
              key={k}
              type="button"
              onClick={() => go(k)}
              aria-label={`Show story from ${p.name}`}
              aria-current={on}
              className={`relative grid size-12 place-items-center rounded-full transition-transform duration-500 ease-out-expo ${on ? "scale-110" : "opacity-60 hover:opacity-100"}`}
            >
              {p.photo ? (
                <img src={asset(p.photo)} alt="" className="size-10 rounded-full object-cover" />
              ) : (
                <span
                  className="grid size-10 place-items-center rounded-full font-display text-sm font-semibold text-white"
                  style={{ background: `linear-gradient(135deg, hsl(${hue(p.name)} 70% 55%), hsl(${(hue(p.name) + 60) % 360} 70% 35%))` }}
                >
                  {p.name.split(" ").map((x) => x[0]).join("")}
                </span>
              )}
              {on && (
                <svg viewBox="0 0 48 48" className="absolute inset-0 size-12 -rotate-90" aria-hidden="true">
                  <circle cx="24" cy="24" r="22.5" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" />
                  <motion.circle
                    key={`${i}-${running}`}
                    cx="24" cy="24" r="22.5" fill="none" stroke="currentColor" strokeWidth="2"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: running ? 1 : 0 }}
                    transition={{ duration: running ? slideMs / 1000 : 0.2, ease: "linear" }}
                  />
                </svg>
              )}
            </button>
          );
        })}
        {n > 1 && <span className="ml-auto flex gap-2">
          <button type="button" aria-label="Previous story" onClick={() => go(i - 1)} className="grid size-11 place-items-center border border-current transition-colors hover:bg-purple-ink hover:text-purple"><ArrowLeftIcon size={18} /></button>
          <button type="button" aria-label="Next story" onClick={() => go(i + 1)} className="grid size-11 place-items-center border border-current transition-colors hover:bg-purple-ink hover:text-purple"><ArrowRightIcon size={18} /></button>
        </span>}
      </div>
    </motion.div>
  );
}

/* A card that tilts toward the pointer with a glow under it. On touch screens it lights up when centred. */
function TiltCard({ children, className = "", delay = 0 }: { children: (on: boolean) => ReactNode; className?: string; delay?: number }) {
  const [wrapRef, centred] = useCentered<HTMLDivElement>();
  const ref = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState(false);
  const rx = useSpring(0, { stiffness: 200, damping: 20 });
  const ry = useSpring(0, { stiffness: 200, damping: 20 });
  const move = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    rx.set((0.5 - py) * 8);
    ry.set((px - 0.5) * 10);
    el.style.setProperty("--mx", `${px * 100}%`);
    el.style.setProperty("--my", `${py * 100}%`);
  };
  const on = hover || centred;
  return (
    <motion.div
      ref={wrapRef}
      className="min-w-0"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.9, delay, ease }}
    >
      <motion.div
        ref={ref}
        onPointerMove={move}
        onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
        onPointerLeave={() => { setHover(false); rx.set(0); ry.set(0); }}
        style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}
        className={`relative h-full overflow-hidden bg-card ${className}`}
      >
        <span className={`approach-glow pointer-events-none absolute inset-0 transition-opacity duration-500 ${on ? "opacity-100" : "opacity-0"}`} aria-hidden="true" />
        <div className="relative h-full">{children(on)}</div>
      </motion.div>
    </motion.div>
  );
}

export function Stories() {
  const [open, setOpen] = useState(false);
  const years = new Date().getFullYear() - sinceYear;
  const brands = credits.slice(0, 5);
  const initials = (c: string) => c.split(/\s+/).map((w) => w[0]).join("").slice(0, 2);
  return (
    <section id="stories" className="frame">
      <div className="rule band py-[120px]">
        <SectionHead title={content.stories.title} link={content.stories.link ? { label: content.stories.link, href: "/contact" } : undefined} />
        <div className="grid gap-4 md:grid-cols-2 [&>*]:min-w-0">
          <div className="grid min-w-0 gap-4">
            {/* brands: the avatars fan out and name themselves */}
            <TiltCard className="flex min-h-[92px] items-center justify-center gap-4 px-6 py-6">
              {(on) => (
                <div className="flex h-full flex-wrap items-center justify-center gap-4">
                  <span className="flex" aria-hidden="true">
                    {brands.map((c, k) => (
                      <motion.span
                        key={c}
                        title={c}
                        className="group/av relative grid size-9 place-items-center rounded-full border-2 border-card bg-paper-2 font-mono text-[11px] text-ink"
                        animate={{ marginLeft: k === 0 ? 0 : on ? 6 : -8, y: on ? [0, -6, 0] : 0 }}
                        transition={{ marginLeft: { type: "spring", stiffness: 260, damping: 20 }, y: { duration: 0.5, delay: k * 0.06 } }}
                        whileHover={{ scale: 1.2, zIndex: 2 }}
                      >
                        {initials(c)}
                        <span className="pointer-events-none absolute bottom-full mb-2 whitespace-nowrap bg-ink px-2 py-1 font-display text-[11px] text-paper opacity-0 transition-opacity group-hover/av:opacity-100">{c}</span>
                      </motion.span>
                    ))}
                    <motion.span
                      className="ml-[-8px] grid size-9 place-items-center rounded-full border-2 border-card bg-purple text-purple-ink"
                      animate={{ rotate: on ? 360 : 0, marginLeft: on ? 6 : -8 }}
                      transition={{ type: "spring", stiffness: 120, damping: 14 }}
                    >
                      <SealCheckIcon size={18} weight="fill" />
                    </motion.span>
                  </span>
                  <span className="font-mono text-[15px]"><CountUp to={credits.length} key={on ? "a" : "b"} />+ {content.stories.brands}</span>
                </div>
              )}
            </TiltCard>

            {/* years: a strip of years lights up from 2016 to now */}
            <TiltCard className="min-h-[280px] p-[clamp(24px,3vw,40px)]" delay={0.05}>
              {(on) => (
                <div className="flex h-full flex-col justify-between gap-10">
                  <h3 className="h3 max-w-[18ch]">{content.stories.yearsTitle}</h3>
                  <div>
                    <div className="mb-6 flex gap-1" aria-hidden="true">
                      {Array.from({ length: years + 1 }, (_, k) => (
                        <motion.span
                          key={k}
                          className="h-6 flex-1 origin-bottom"
                          initial={{ backgroundColor: "var(--line)", scaleY: 0.4 }}
                          whileInView={{ backgroundColor: "var(--purple)", scaleY: 1 }}
                          animate={on ? { scaleY: [1, 1.6, 1] } : undefined}
                          viewport={{ once: true }}
                          transition={{ delay: (on ? 0 : 0.4) + k * 0.06, duration: 0.4 }}
                          title={String(sinceYear + k)}
                        />
                      ))}
                    </div>
                    <span className="block font-display text-[clamp(44px,4.4vw,64px)] font-medium leading-none text-purple">
                      <CountUp to={years} suffix="+" key={on ? "a" : "b"} />
                    </span>
                    <span className="mt-2 flex justify-between font-mono text-[15px]">
                      <span>{content.stories.yearsLabel}</span>
                    </span>
                  </div>
                </div>
              )}
            </TiltCard>
          </div>

          <div className="grid min-w-0 gap-4">
            {/* case studies: project names roll past */}
            <TiltCard className="min-h-[280px] p-[clamp(24px,3vw,40px)]" delay={0.1}>
              {(on) => (
                <div className="flex h-full flex-col justify-between gap-10">
                  <h3 className="h3 max-w-[20ch]">{content.stories.projectsTitle}</h3>
                  <div>
                    <div className="mb-6 overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_15%,#000_85%,transparent)]" aria-hidden="true">
                      <div className="flex w-max gap-2" style={{ animation: `marquee ${on ? 10 : 24}s linear infinite` }}>
                        {[...projects, ...projects].map((pr, k) => (
                          <span key={k} className={`whitespace-nowrap border px-3 py-1 font-mono text-[12px] transition-colors duration-500 ${on ? "border-purple text-purple" : "border-line text-muted"}`}>{pr.title}</span>
                        ))}
                      </div>
                    </div>
                    <span className="block font-display text-[clamp(44px,4.4vw,64px)] font-medium leading-none text-purple">
                      <CountUp to={projects.length} key={on ? "a" : "b"} />
                    </span>
                    <Link to="/work" className="link-underline mt-2 inline-block font-mono text-[15px]">{content.stories.projectsLabel}</Link>
                  </div>
                </div>
              )}
            </TiltCard>

            {/* availability: the switch is real, flip it */}
            <TiltCard className="min-h-[92px] px-6 py-6" delay={0.15}>
              {() => (
                <div className="flex h-full flex-wrap items-center justify-center gap-4">
                  <span className="inline-flex items-center gap-2 font-mono text-[15px]">
                    <span className="relative grid size-4 place-items-center" aria-hidden="true">
                      <span className="absolute inset-0 animate-ping rounded-full bg-purple/40" />
                      <LightningIcon size={16} weight="fill" className="relative text-purple" />
                    </span>
                    {content.stories.available}
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={open}
                    aria-label="Show how to book me"
                    onClick={() => setOpen((v) => !v)}
                    className="relative inline-flex h-7 w-12 items-center rounded-full bg-purple p-1"
                  >
                    <motion.span
                      className="grid size-5 place-items-center rounded-full bg-purple-ink text-purple"
                      initial={{ x: 0 }}
                      whileInView={{ x: 20 }}
                      animate={{ x: 20, rotate: open ? 360 : 0 }}
                      viewport={{ once: true }}
                      transition={{ type: "spring", stiffness: 300, damping: 18, delay: open ? 0 : 0.4 }}
                    >
                      <CheckIcon size={12} weight="bold" />
                    </motion.span>
                  </button>
                  <AnimatePresence>
                    {open && (
                      <motion.span
                        className="basis-full text-center"
                        initial={{ opacity: 0, height: 0, y: -8 }}
                        animate={{ opacity: 1, height: "auto", y: 0 }}
                        exit={{ opacity: 0, height: 0 }}
                      >
                        <Link to="/contact" className="btn btn-accent mt-2 inline-flex px-6 py-3"><BtnInner>{content.stories.book}</BtnInner></Link>
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </TiltCard>
          </div>
        </div>

        {testimonials.length > 0 && <QuoteCarousel />}
      </div>
    </section>
  );
}

/* ---------- motion reels ---------- */

/* A reel's cover, with its silent loop on top while the card is on screen. */
function ReelMedia({ reel }: { reel: Reel }) {
  const ref = useRef<HTMLSpanElement>(null);
  const on = useInView(ref, { amount: 0.05 });
  return (
    <span ref={ref} className="relative block size-full transition-transform duration-700 ease-out-expo group-hover:scale-105">
      <ReelFace reel={reel} />
      {reel.video && <LoopClip src={reel.video} on={on} />}
    </span>
  );
}

const REEL_SPEED = 38; // px per second: slow enough to read, quick enough to feel alive

export function MotionReels({ onPlay }: { onPlay: (r: Reel) => void }) {
  const set = useRef<HTMLDivElement>(null); // one copy of the cards; the loop wraps at its width
  const x = useMotionValue(0);
  const progress = useMotionValue(0);
  const hovered = useRef(false);
  const drag = useRef({ down: false, x: 0, start: 0, moved: 0, id: -1 });
  const nudge = useRef<ReturnType<typeof animate> | null>(null);
  const reduce = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const inView = useInView(box, { amount: 0.1 });
  const span = useRef(1); // one copy plus the gap to the next, measured once rather than on every frame
  useEffect(() => {
    if (!set.current) return;
    const ro = new ResizeObserver(() => { span.current = (set.current?.offsetWidth ?? 1) + 24; });
    ro.observe(set.current);
    return () => ro.disconnect();
  }, []);

  const wrap = (v: number) => {
    const w = span.current;
    let n = v % w;
    if (n > 0) n -= w;
    return n;
  };

  // The strip drifts on its own in a seamless loop; it pauses while hovered, dragged or off screen.
  useAnimationFrame((_, delta) => {
    if (reduce || !inView || hovered.current || drag.current.down || nudge.current) return;
    // a late frame (tab switch, slow phone) must not make the strip jump
    const nx = wrap(x.get() - (REEL_SPEED * Math.min(delta, 50)) / 1000);
    x.set(nx);
  });
  useMotionValueEvent(x, "change", (v) => {
    progress.set(-wrap(v) / span.current);
  });

  const step = (dir: number) => {
    const card = set.current?.querySelector("button");
    const by = ((card?.getBoundingClientRect().width ?? 300) + 24) * dir;
    nudge.current?.stop();
    nudge.current = animate(x, x.get() - by, {
      duration: 0.7,
      ease,
      onUpdate: (v) => x.set(wrap(v)),
      onComplete: () => { nudge.current = null; },
    });
  };

  const arrow = "grid size-12 place-items-center bg-paper-2 transition-colors duration-300 hover:bg-purple hover:text-purple-ink";
  const cards = (copy: number) =>
    reels.map((r) => {
      const wide = r.format === "landscape";
      const square = r.format === "square";
      return (
        <button
          key={`${copy}-${r.video || r.title}`}
          aria-label={`Play ${r.title}, ${r.client}`}
          type="button"
          onClick={() => onPlay(r)}
          data-cursor="Play"
          draggable={false}
          tabIndex={copy === 0 ? 0 : -1}
          aria-hidden={copy === 0 ? undefined : true}
          onFocus={() => (hovered.current = true)}
          onBlur={() => (hovered.current = false)}
          className="group shrink-0 bg-paper-2 p-4 text-left"
        >
          <span className={`relative block overflow-hidden ${wide ? "aspect-video" : square ? "aspect-square" : "aspect-[9/16]"} h-[360px] md:h-[480px]`}>
            <ReelMedia reel={r} />
            <span className="absolute right-3 top-3 grid size-12 place-items-center bg-purple text-purple-ink transition-transform duration-500 ease-out-expo group-hover:scale-110"><PlayIcon size={18} weight="fill" aria-hidden="true" /></span>
          </span>
          <span className="flex w-0 min-w-full items-center justify-between gap-4 pt-4">
            <span className="truncate font-display text-xl font-medium">{r.client}</span>
            <span className="inline-flex shrink-0 items-center gap-2 font-mono text-[12px] uppercase tracking-[0.04em] text-muted">
              <span className={`inline-block border border-current ${wide ? "h-2.5 w-4" : square ? "size-3.5" : "h-4 w-2.5"}`} aria-hidden="true" />
              {wide ? "16:9" : square ? "1:1" : "9:16"}
            </span>
          </span>
        </button>
      );
    });

  return (
    <section id="reels" className="frame">
      <div className="rule band py-[120px]">
        <SectionHead title={content.reels.title} />
        <div className="-mt-6 mb-10 flex flex-wrap items-end justify-between gap-6">
          <p className="max-w-[60ch] text-muted">{content.reels.intro}</p>
          <div className="flex gap-2">
            <button type="button" aria-label="Previous reels" onClick={() => step(-1)} className={arrow}><ArrowLeftIcon size={20} /></button>
            <button type="button" aria-label="Next reels" onClick={() => step(1)} className={arrow}><ArrowRightIcon size={20} /></button>
          </div>
        </div>
        <div
          ref={box}
          className="-mx-[clamp(20px,5.8vw,84px)] cursor-grab touch-pan-y overflow-hidden active:cursor-grabbing"
          onPointerEnter={(e) => { if (e.pointerType === "mouse") hovered.current = true; }}
          onPointerLeave={() => { hovered.current = false; drag.current.down = false; }}
          onPointerDown={(e) => {
            nudge.current?.stop(); nudge.current = null;
            drag.current = { down: true, x: e.clientX, start: x.get(), moved: 0, id: e.pointerId };
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (!d.down) return;
            const dx = e.clientX - d.x;
            d.moved = Math.max(d.moved, Math.abs(dx));
            if (d.moved > 6) (e.currentTarget as HTMLElement).setPointerCapture?.(d.id);
            x.set(wrap(d.start + dx));
          }}
          onPointerUp={() => { drag.current.down = false; }}
          onPointerCancel={() => { drag.current.down = false; }}
          onClickCapture={(e) => {
            if (drag.current.moved > 6) { e.preventDefault(); e.stopPropagation(); drag.current.moved = 0; }
          }}
        >
          <motion.div className="flex w-max gap-6 pl-[clamp(20px,5.8vw,84px)] will-change-transform" style={{ x }}>
            <div ref={set} className="flex gap-6 pr-0">{cards(0)}</div>
            <div className="flex gap-6" aria-hidden="true">{cards(1)}</div>
            {/* a short strip needs a third copy to fill a wide screen */}
            {reels.length < 8 && <div className="flex gap-6" aria-hidden="true">{cards(2)}</div>}
          </motion.div>
        </div>
        <div className="mt-6 h-px w-full bg-line" aria-hidden="true">
          <motion.div className="h-px w-1/4 bg-purple" style={{ x: useTransform(progress, (p) => `${p * 300}%`) }} />
        </div>
      </div>
    </section>
  );
}

/* ---------- FAQ ---------- */

const faqs = content.faq.items.map((f) => [f.q, f.a] as const);

export function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" className="frame">
      <div className="rule band py-[120px]">
        <Rise className="text-center">
          <h2 className="h2">{content.faq.title}</h2>
          <p className="mt-4">{content.faq.intro}</p>
        </Rise>
        <div className="mt-14 grid gap-2">
          {faqs.map(([q, a], i) => {
            const isOpen = open === i;
            return (
              <div key={q} className={`transition-colors duration-500 ${isOpen ? "bg-paper-2" : ""}`}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-${i}`}
                  onClick={() => setOpen(isOpen ? -1 : i)}
                  className="faq-row group relative flex min-h-[73px] w-full items-center gap-3 px-5 py-6 text-left md:px-7"
                >
                  <span className="relative font-display text-[clamp(17px,1.4vw,19px)] font-medium text-muted transition-colors duration-300 group-hover:text-purple-ink">
                    {String(i + 1).padStart(2, "0")}.
                  </span>
                  <span className="relative flex-1 font-display text-[clamp(17px,1.4vw,19px)] font-medium transition-colors duration-300 group-hover:text-purple-ink">{q}</span>
                  <PlusIcon
                    size={20}
                    className={`relative shrink-0 text-muted transition-transform duration-500 ease-out-expo group-hover:text-purple-ink ${isOpen ? "rotate-45" : ""}`}
                    aria-hidden="true"
                  />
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
                      <p className="max-w-[90ch] px-5 pb-7 font-mono text-[15px] leading-relaxed text-muted md:px-7">{a}</p>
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

/* ---------- footer ---------- */

function FooterLink({ to, label, external = false }: { to: string; label: string; external?: boolean }) {
  // Hover: the whole row fills with the accent, text turns dark, the arrow turns 45° to point right.
  const cls =
    "group flex items-center justify-between border-b border-dashed border-line px-2 py-4 uppercase transition-colors duration-300 ease-out-expo hover:border-purple hover:bg-purple hover:text-purple-ink focus-visible:bg-purple focus-visible:text-purple-ink";
  const inner = (
    <>
      <span className="truncate">{label}</span>
      <ArrowUpRightIcon size={18} className="shrink-0 text-muted transition-transform duration-500 ease-out-expo group-hover:rotate-45 group-hover:text-purple-ink" aria-hidden="true" />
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

const social = content.social;

/* Giant logo: rises out of a mask as the footer scrolls in, and a purple glow follows the pointer across it. */
function FooterLogo() {
  const box = useRef<HTMLAnchorElement>(null);
  const { scrollYProgress } = useScroll({ target: box, offset: ["start end", "end end"] });
  const y = useTransform(scrollYProgress, [0, 1], ["60%", "0%"]);
  const clip = useTransform(scrollYProgress, [0, 0.85], ["inset(100% 0% 0% 0%)", "inset(0% 0% 0% 0%)"]);
  const [ref, centred] = useCentered<HTMLDivElement>();
  const move = (e: React.PointerEvent) => {
    const el = box.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
    el.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
  };
  return (
    <div ref={ref} className="rule band overflow-hidden py-[72px]">
      <Link
        ref={box}
        to="/"
        aria-label="Basco Creative, home"
        onPointerMove={move}
        className={`footer-logo group relative block ${centred ? "is-lit" : ""}`}
      >
        <motion.span className="relative block text-muted" style={{ y, clipPath: clip }}>
          {site.logo ? <img src={asset(site.logo)} alt={site.name} className="h-auto w-full" /> : <BascoLogo className="h-auto w-full" title="Basco Creative" />}
          {/* purple copy, only visible inside the glow around the pointer */}
          <span className="footer-logo-glow absolute inset-0 text-purple" aria-hidden="true">
            {site.logo ? <img src={asset(site.logo)} alt="" className="h-auto w-full" /> : <BascoLogo className="h-auto w-full" />}
          </span>
        </motion.span>
      </Link>
    </div>
  );
}

export function NoirFooter() {
  const f = content.footer;
  const [from, setFrom] = useState("");
  const [hp, setHp] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [err, setErr] = useState("");
  const shownAt = useRef(Date.now());
  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("sending");
    const r = await sendMessage({ email: from, source: "footer", website: hp, shownAt: shownAt.current, message: "Please get in touch about a project." });
    if (r.ok) { setState("sent"); setFrom(""); } else { setState("error"); setErr(r.error); }
  };
  const rowIn = (i: number) => ({
    initial: { opacity: 0, x: -24 },
    whileInView: { opacity: 1, x: 0 },
    viewport: { once: true, amount: 0.5 },
    transition: { duration: 0.7, delay: i * 0.06, ease },
  });
  return (
    <footer id="footer" className="frame">
      <div className="rule band grid grid-cols-1 gap-14 py-[84px] lg:grid-cols-[0.9fr_1.1fr]">
        <Rise className="min-w-0">
          <p className="font-display text-xl">{f.heading}</p>
          <p className="mt-4 max-w-[44ch]">{f.text}</p>
          <form onSubmit={send} className="mt-8 flex max-w-[460px] gap-2">
            <label htmlFor="footer-email" className="sr-only">Your email</label>
            <input
              id="footer-email"
              type="email"
              required
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              placeholder={f.placeholder}
              className="min-h-14 min-w-0 flex-1 bg-paper-2 px-4 text-base text-ink transition-shadow duration-300 placeholder:text-muted focus:shadow-[inset_0_-2px_0_var(--purple)] focus:outline-none"
            />
            <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" value={hp} onChange={(e) => setHp(e.target.value)} name="website" />
            <button type="submit" disabled={state === "sending"} className="btn btn-accent shrink-0 px-8 disabled:opacity-70"><BtnInner arrow={false}>{state === "sending" ? "Sending…" : f.button}</BtnInner></button>
          </form>
          <AnimatePresence mode="wait">
            <motion.p
              key={state}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className={`mt-2 text-[13px] ${state === "error" ? "text-[#ff8f8f]" : state === "sent" ? "text-purple" : "text-muted"}`}
              aria-live="polite"
            >
              {state === "sent" ? "Thanks! I’ll be in touch at that address soon." : state === "error" ? err : "\u00a0"}
            </motion.p>
          </AnimatePresence>
        </Rise>
        <div className="grid min-w-0 grid-cols-2 gap-x-4 self-start sm:gap-x-8 [&>*]:min-w-0">
          <div>
            {[["/work", "Works"], ["/blog", "Blog"], ["/about", "About"], ["/contact", "Contact"]].map(([to, label], i) => (
              <motion.div key={label} {...rowIn(i)}><FooterLink to={to} label={label} /></motion.div>
            ))}
          </div>
          <div>
            {f.links.map((l, i) => {
              const to = l.url === "resume" ? resumeUrl : l.url;
              return <motion.div key={`${l.label}-${i}`} {...rowIn(i + 2)}><FooterLink to={to} label={l.label} external={/^https?:/.test(to) || to === resumeUrl} /></motion.div>;
            })}
          </div>
        </div>
      </div>

      <div className="rule grid items-stretch md:grid-cols-[1fr_auto]">
        <Rise className="band py-8">
          <p className="font-display text-xl">{f.contactLabel}</p>
          <a href={`mailto:${site.email}`} className="link-underline font-display text-xl transition-colors hover:text-purple">{site.email}</a>
        </Rise>
        <ul className="flex min-w-0 border-t border-line md:border-t-0">
          {social.map((s, i) => (
            <motion.li
              key={s.label}
              className="min-w-0 flex-1 border-l border-line first:border-l-0 md:flex-none md:first:border-l"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ type: "spring", stiffness: 200, damping: 18, delay: i * 0.08 }}
            >
              <a
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.label}
                title={s.label}
                className="social-cell group relative grid h-full min-h-[96px] place-items-center overflow-hidden px-2 sm:px-8"
              >
                <SocialIcon name={s.icon} className="relative size-7 sm:size-9 transition-transform duration-500 ease-out-expo group-hover:-rotate-12 group-hover:scale-110" />
              </a>
            </motion.li>
          ))}
        </ul>
      </div>

      <FooterLogo />

      <div className="rule band flex flex-wrap items-center justify-between gap-4 py-6">
        <motion.span whileHover={{ rotate: 360 }} transition={{ duration: 0.8, ease }} className="inline-block">
          {site.icon ? <img src={asset(site.icon)} alt="" className="h-8 w-auto" /> : <BascoIcon className="h-8 w-auto" />}
        </motion.span>
        <p className="text-[15px]">{f.builtBy}</p>
      </div>
    </footer>
  );
}
