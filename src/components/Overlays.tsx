import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon, XIcon } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { projects } from "../content";
import type { Project, Reel } from "../types";
import { Poster } from "./Poster";
import { ReelFace } from "./Reels";
import { asset } from "../content";

const ease = [0.16, 1, 0.3, 1] as const;

const up = (d = 0) => ({
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, delay: 0.25 + d, ease },
});

/** The case study. The poster you clicked grows into the banner (shared layoutId). */
export function Spotlight({ project, onClose, onNext }: { project: Project; onClose: () => void; onNext: (slug: string) => void }) {
  const scroller = useRef<HTMLDivElement>(null);
  const backBtn = useRef<HTMLButtonElement>(null);
  const i = projects.indexOf(project);
  const next = projects[(i + 1) % projects.length];

  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
    backBtn.current?.focus({ preventScroll: true, focusVisible: false } as FocusOptions);
    document.title = `${project.title}, Cyril Adesegha`;
    return () => { document.title = "Cyril Adesegha, designer & creative technologist"; };
  }, [project]);

  const meta: [string, string][] = [
    ["Role", project.role],
    ["Type", project.kind],
    ["Disciplines", project.disciplines.join(", ")],
    ["Status", project.status],
  ];

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="spot-title"
      className="fixed inset-0 z-[70] bg-paper"
      initial={{ clipPath: "inset(100% 0 0 0 round 40px 40px 0 0)" }}
      animate={{ clipPath: "inset(0% 0 0 0 round 0px 0px 0 0)" }}
      exit={{ clipPath: "inset(100% 0 0 0 round 40px 40px 0 0)", transition: { duration: 0.6, ease: [0.7, 0, 0.84, 0] } }}
      transition={{ duration: 0.85, ease }}
      onKeyDown={(e) => e.key === "Escape" && onClose()}
    >
      <div ref={scroller} data-lenis-prevent className="absolute inset-0 overflow-y-auto overscroll-contain">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-paper/85 px-[max(5vw,18px)] py-3 backdrop-blur-xl">
          <button ref={backBtn} type="button" onClick={onClose} className="pill pill-line min-h-11 text-[15px]">
            <ArrowLeftIcon size={16} aria-hidden="true" /> Back to work
          </button>
          <span className="hidden text-sm font-semibold text-purple sm:block">Spotlight</span>
        </div>

        <header className="band pb-10 pt-8">
          <motion.h2 id="spot-title" className="display text-[clamp(42px,8.6vw,140px)] [overflow-wrap:anywhere]" {...up()}>
            {project.title}
          </motion.h2>
          <motion.p className="mt-6 max-w-[38ch] text-[clamp(19px,2vw,26px)] font-medium leading-snug text-muted" {...up(0.06)}>
            {project.summary}
          </motion.p>
        </header>

        <motion.dl className="band grid grid-cols-2 gap-y-2 md:grid-cols-4" {...up(0.12)}>
          {meta.map(([k, v]) => (
            <div key={k} className="border-t border-line py-4 pr-4">
              <dt className="text-[13px] text-muted">{k}</dt>
              <dd className="font-semibold">{v}</dd>
            </div>
          ))}
        </motion.dl>

        <div className="band mt-8">
          <motion.div layoutId={`poster-${project.slug}`} className="aspect-[4/3] overflow-hidden rounded-[32px] md:aspect-[16/8]" transition={{ duration: 0.8, ease }}>
            <Poster title={project.title} kind={project.kind} palette={project.palette} shape={project.shape} cover={project.cover} size="hero" />
          </motion.div>
        </div>

        <div className="band mx-auto grid max-w-[1400px] gap-x-16 gap-y-14 py-[clamp(56px,8vw,110px)] md:grid-cols-[0.7fr_1.3fr]">
          <h3 className="display-md text-2xl">Overview</h3>
          <p className="max-w-[62ch] text-lg">{project.overview}</p>
          <h3 className="display-md text-2xl">The problem</h3>
          <p className="max-w-[62ch] text-lg">{project.problem}</p>
        </div>

        <section className="band">
          <div className="grid gap-8 rounded-[32px] bg-ink p-[clamp(28px,5vw,64px)] text-paper md:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="mb-3 text-sm text-paper/60">The key decision</p>
              <h3 className="display text-[clamp(30px,3.8vw,56px)]">{project.decision.title}</h3>
            </div>
            <p className="text-[clamp(17px,1.5vw,21px)] text-paper/85">{project.decision.text}</p>
          </div>
        </section>

        <div className="band mx-auto grid max-w-[1400px] gap-x-16 gap-y-6 py-[clamp(56px,8vw,110px)] md:grid-cols-[0.7fr_1.3fr]">
          <h3 className="display-md text-2xl">What I did</h3>
          <ul className="grid gap-4">
            {project.did.map((d) => (
              <li key={d} className="flex gap-3 text-lg">
                <span className="mt-[0.6em] size-2 shrink-0 rounded-full bg-purple" aria-hidden="true" />
                {d}
              </li>
            ))}
          </ul>
        </div>

        {project.highlights.length > 0 && (
          <section className="band">
            <h3 className="display-md mb-6 text-2xl">Highlights</h3>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,270px),1fr))] gap-4">
              {project.highlights.map((h) => (
                <article key={h.title} className="overflow-hidden rounded-3xl bg-card shadow-[0_0_0_1px_var(--line)]">
                  {h.image && <img src={asset(h.image)} alt={h.title} loading="lazy" className="aspect-[4/3] w-full object-cover" />}
                  <div className="p-6">
                    <h4 className="display-md text-lg">{h.title}</h4>
                    <p className="mt-1.5 text-[15px] text-muted">{h.text}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        <div className="band mt-14 flex flex-wrap items-start justify-between gap-8">
          <div className="flex flex-wrap gap-1.5">{project.stack.map((s) => <span key={s} className="tag">{s}</span>)}</div>
          {project.links.length > 0 && (
            <div className="flex flex-wrap gap-2.5">
              {project.links.map((l) => (
                <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className="pill pill-ink">
                  {l.label} <ArrowUpRightIcon size={16} aria-hidden="true" />
                </a>
              ))}
            </div>
          )}
        </div>
        {project.note && (
          <p className="band mt-8"><span className="block max-w-[64ch] rounded-2xl bg-paper-2 px-5 py-4 text-sm text-muted">Note: {project.note}</span></p>
        )}

        <div className="band pb-[max(5vw,18px)] pt-[clamp(60px,8vw,110px)]">
          <button
            type="button"
            onClick={() => onNext(next.slug)}
            data-cursor="Next"
            className="group block w-full rounded-[32px] bg-purple p-[clamp(28px,5vw,60px)] text-left text-purple-ink transition-colors duration-500 hover:bg-ink hover:text-paper"
          >
            <span className="text-[15px] opacity-80">Next project</span>
            <span className="display mt-2 flex items-center justify-between gap-6 text-[clamp(34px,6vw,96px)]">
              {next.title}
              <ArrowRightIcon className="shrink-0 transition-transform duration-500 group-hover:translate-x-3" size="0.6em" aria-hidden="true" />
            </span>
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export interface PlayRequest {
  title: string;
  video?: string;
  reel?: Reel;
}

/** Plays the mp4 if it exists; otherwise shows the reel poster and says the cut is on its way. */
/** YouTube, Vimeo and Google Drive links play in their own player; anything else is treated as a video file. */
export function embedUrl(url: string): string | null {
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}?autoplay=1&rel=0&playsinline=1`;
  const vm = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vm) return `https://player.vimeo.com/video/${vm[1]}?autoplay=1`;
  const gd = url.match(/drive\.google\.com\/file\/d\/([\w-]+)/);
  if (gd) return `https://drive.google.com/file/d/${gd[1]}/preview`;
  return null;
}

export function Player({ req, onClose }: { req: PlayRequest | null; onClose: () => void }) {
  const [hasVideo, setHasVideo] = useState(false);
  const closeBtn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    setHasVideo(false);
    if (req) closeBtn.current?.focus({ focusVisible: false } as FocusOptions);
  }, [req]);
  const fallback: Reel = req?.reel ?? {
    title: "Showreel 2026",
    client: "Basco",
    line: "Design. Build. Create.",
    palette: { bg: "#6A2BE0", ink: "#FFFFFF", accent: "#FFD43B" },
  };
  return (
    <AnimatePresence>
      {req && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={req.title}
          className="fixed inset-0 z-[90] grid place-items-center content-center gap-4 bg-[#0d0716]/92 px-4 pb-8 pt-20 text-white"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => e.target === e.currentTarget && onClose()}
          onKeyDown={(e) => e.key === "Escape" && onClose()}
        >
          <button ref={closeBtn} type="button" onClick={onClose} aria-label="Close" className="absolute right-5 top-5 grid size-12 place-items-center rounded-full shadow-[inset_0_0_0_1.5px_white] transition-colors hover:bg-white hover:text-black">
            <XIcon size={20} />
          </button>
          <motion.div
            className={`relative max-w-full overflow-hidden rounded-[28px] ${
              req.reel?.format === "landscape" ? "aspect-video w-[min(92vw,1280px,calc(76vh*16/9))]" : "aspect-[9/16] h-[min(76vh,760px)]"
            }`}
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 24 }}
          >
            <ReelFace reel={fallback} big />
            {req.video && embedUrl(req.video) && (
              <iframe
                src={embedUrl(req.video)!}
                title={req.title}
                allow="autoplay; fullscreen; picture-in-picture"
                allowFullScreen
                onLoad={() => setHasVideo(true)}
                className="absolute inset-0 size-full bg-black"
              />
            )}
            {req.video && !embedUrl(req.video) && (
              <video
                src={asset(req.video)}
                autoPlay
                controls
                playsInline
                onLoadedData={() => setHasVideo(true)}
                className={`absolute inset-0 size-full bg-black object-cover transition-opacity ${hasVideo ? "opacity-100" : "opacity-0"}`}
              />
            )}
          </motion.div>
          <p className="text-[15px] text-white/75">{hasVideo ? req.title : `${req.title}. The full cut is coming soon.`}</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
