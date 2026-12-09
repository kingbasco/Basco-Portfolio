/* Page-level routes: Home, Work, a case-study page per project, About and Contact. */
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon, CheckIcon, CopyIcon } from "@phosphor-icons/react";
import { motion } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Poster } from "./components/Poster";
import {
  Approach,
  ClientStrip,
  Faq,
  MotionReels,
  NoirHero,
  NoirWork,
  Rise,
  Services,
  Timeline,
  Toolkit,
  WhatIDo,
  resumeUrl,
} from "./components/Noir";
import { projects, site } from "./content";
import type { Reel } from "./types";

const ease = [0.16, 1, 0.3, 1] as const;
const asset = (p: string) => `${import.meta.env.BASE_URL}${p}`;

function useTitle(title: string) {
  useEffect(() => {
    document.title = title;
  }, [title]);
}

/** The page-top block used on inner pages: big title + intro, under the header. */
function PageHero({ title, intro, children }: { title: string; intro?: string; children?: ReactNode }) {
  return (
    <section className="frame pt-[136px] lg:pt-[92px]">
      <div className="band pb-20 pt-24 md:pt-32">
        <motion.h1
          className="font-display text-[clamp(48px,6.2vw,80px)] font-semibold leading-[1.15]"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease }}
        >
          {title}
        </motion.h1>
        {intro && (
          <motion.p
            className="mt-6 max-w-[56ch]"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.1, ease }}
          >
            {intro}
          </motion.p>
        )}
        {children}
      </div>
    </section>
  );
}

/* ---------- Home ---------- */

export function HomePage({ ready, onPlayReel, onPlay }: { ready: boolean; onPlayReel: () => void; onPlay: (r: Reel) => void }) {
  const navigate = useNavigate();
  const open = (slug: string) => navigate(`/work/${slug}`);
  useTitle("Cyril Adesegha, designer & creative technologist");
  return (
    <>
      <NoirHero ready={ready} onPlayReel={onPlayReel} />
      <ClientStrip />
      <WhatIDo onOpen={open} />
      <NoirWork onOpen={() => {}} limit={4} showMore={false} link={{ label: "All Work", href: "/work" }} />
      <Services />
      <Approach />
      <Toolkit />
      <Timeline />
      <MotionReels onPlay={onPlay} />
      <Faq />
    </>
  );
}

/* ---------- Work ---------- */

export function WorkPage() {
  useTitle("Work, Cyril Adesegha");
  return (
    <>
      <PageHero
        title="Work"
        intro="Products I designed and built, brands I shaped and the motion that launched them. Open any project for the full story: the problem, the key decision and what I did."
      />
      <NoirWork onOpen={() => {}} title="Selected projects" />
    </>
  );
}

/* ---------- Case study ---------- */

export function CaseStudyPage() {
  const { slug } = useParams();
  const project = projects.find((p) => p.slug === slug);
  useTitle(project ? `${project.title}, Cyril Adesegha` : "Project not found");
  if (!project) return <NotFoundPage />;

  const i = projects.indexOf(project);
  const next = projects[(i + 1) % projects.length];
  const meta: [string, string][] = [
    ["Role", project.role],
    ["Type", project.kind],
    ["Disciplines", project.disciplines.join(", ")],
    ["Status", project.status],
  ];

  return (
    <article key={project.slug}>
      <section className="frame pt-[136px] lg:pt-[92px]">
        <div className="band pb-14 pt-16 md:pt-24">
          <Link to="/work" className="inline-flex items-center gap-2 text-[15px] uppercase transition-colors hover:text-purple">
            <ArrowLeftIcon size={16} aria-hidden="true" /> All work
          </Link>
          <motion.h1
            className="mt-8 font-display text-[clamp(44px,6.2vw,80px)] font-semibold leading-[1.1] [overflow-wrap:anywhere]"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease }}
          >
            {project.title}
          </motion.h1>
          <motion.p
            className="mt-6 max-w-[48ch] font-display text-[clamp(20px,2vw,26px)] leading-snug text-muted"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.08, ease }}
          >
            {project.summary}
          </motion.p>
        </div>
      </section>

      <section className="frame">
        <dl className="rule band grid grid-cols-2 md:grid-cols-4">
          {meta.map(([k, v]) => (
            <div key={k} className="py-6 pr-6">
              <dt className="text-[13px] uppercase text-muted">{k}</dt>
              <dd className="mt-1 font-display text-lg font-medium">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="frame">
        <div className="rule band py-16">
          <motion.div
            className="aspect-[4/3] overflow-hidden md:aspect-[16/8]"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.15, ease }}
          >
            <Poster title={project.title} kind={project.kind} palette={project.palette} shape={project.shape} cover={project.cover} size="hero" />
          </motion.div>
        </div>
      </section>

      <section className="frame">
        <div className="rule band grid gap-x-16 gap-y-14 py-[120px] md:grid-cols-[0.7fr_1.3fr]">
          <h2 className="h3">Overview</h2>
          <p className="max-w-[62ch]">{project.overview}</p>
          <h2 className="h3">The problem</h2>
          <p className="max-w-[62ch]">{project.problem}</p>
        </div>
      </section>

      <section className="frame">
        <div className="rule band py-[120px]">
          <Rise className="grid gap-8 bg-paper-2 p-[clamp(28px,5vw,64px)] md:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="mb-3 text-[13px] uppercase text-purple">The key decision</p>
              <h2 className="h2">{project.decision.title}</h2>
            </div>
            <p className="self-end text-[17px]">{project.decision.text}</p>
          </Rise>
        </div>
      </section>

      <section className="frame">
        <div className="rule band grid gap-x-16 gap-y-8 py-[120px] md:grid-cols-[0.7fr_1.3fr]">
          <h2 className="h3">What I did</h2>
          <ul className="grid gap-4">
            {project.did.map((d) => (
              <li key={d} className="flex gap-4">
                <span className="mt-[0.55em] size-2 shrink-0 bg-purple" aria-hidden="true" />
                {d}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {project.highlights.length > 0 && (
        <section className="frame">
          <div className="rule band py-[120px]">
            <h2 className="h2 mb-14">Highlights</h2>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,280px),1fr))] gap-6">
              {project.highlights.map((h, k) => (
                <Rise key={h.title} delay={k * 0.05} className="flex min-h-[260px] flex-col justify-between bg-card p-8">
                  {h.image && <img src={asset(h.image)} alt={h.title} loading="lazy" className="mb-6 aspect-[4/3] w-full object-cover" />}
                  <span className="font-display text-lg">0{k + 1}/</span>
                  <span>
                    <h3 className="h3">{h.title}</h3>
                    <p className="mt-3 text-[15px]">{h.text}</p>
                  </span>
                </Rise>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="frame">
        <div className="rule band flex flex-wrap items-start justify-between gap-8 py-16">
          <div className="flex flex-wrap gap-2">
            {project.stack.map((s) => <span key={s} className="tag">{s}</span>)}
          </div>
          {project.links.length > 0 && (
            <div className="flex flex-wrap gap-3">
              {project.links.map((l) => (
                <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className="btn btn-accent">
                  {l.label} <ArrowUpRightIcon size={18} aria-hidden="true" />
                </a>
              ))}
            </div>
          )}
        </div>
        {project.note && (
          <p className="band pb-16">
            <span className="block max-w-[64ch] bg-paper-2 px-6 py-5 text-[15px] text-muted">Note: {project.note}</span>
          </p>
        )}
      </section>

      <section className="frame">
        <div className="rule band py-[84px]">
          <Link
            to={`/work/${next.slug}`}
            data-cursor="Next"
            className="group block bg-purple p-[clamp(28px,5vw,60px)] text-purple-ink transition-colors duration-500 hover:bg-ink hover:text-paper"
          >
            <span className="text-[15px] uppercase opacity-80">Next project</span>
            <span className="mt-3 flex items-center justify-between gap-6 font-display text-[clamp(36px,5vw,72px)] font-semibold leading-tight">
              {next.title}
              <ArrowRightIcon className="shrink-0 transition-transform duration-500 group-hover:translate-x-3" size="0.7em" aria-hidden="true" />
            </span>
          </Link>
        </div>
      </section>
    </article>
  );
}

/* ---------- About ---------- */

export function AboutPage() {
  const navigate = useNavigate();
  const [photo, setPhoto] = useState(true);
  useTitle("About, Cyril Adesegha");
  return (
    <>
      <section className="frame pt-[136px] lg:pt-[92px]">
        <div className="band grid items-center gap-14 pb-24 pt-24 md:pt-32 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <motion.h1
              className="font-display text-[clamp(48px,6.2vw,80px)] font-semibold leading-[1.15]"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease }}
            >
              Hi, I’m Cyril.
            </motion.h1>
            <motion.div
              className="mt-8 grid max-w-[60ch] gap-5"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.1, ease }}
            >
              <p>
                Most people call me Basco. I’m a product designer and creative technologist in Nigeria with a computer science degree from
                FUTA, and I’ve been designing since 2016.
              </p>
              <p>
                I’ve worked on both sides of the screen: the shopper choosing a shirt on Daily Steeze and the team keeping its sizes in stock,
                the learner submitting work on Apply Flow and the staff reviewing it.
              </p>
              <p>
                I also edit video and build motion. At Zent that meant designing the merchant dashboard and making the explainers for its
                launch. In my own work it means testing AI tools on real edits, and showing where I still had to make the call myself.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <a href={resumeUrl} target="_blank" rel="noopener noreferrer" className="btn btn-accent">
                  My resume <ArrowUpRightIcon size={18} aria-hidden="true" />
                </a>
                <Link to="/contact" className="btn btn-dark">Get in touch</Link>
              </div>
            </motion.div>
          </div>
          <motion.div
            className="relative mx-auto aspect-[4/5] w-full max-w-[420px] overflow-hidden bg-[#1d1430]"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.15, ease }}
          >
            {photo ? (
              <img src={asset("portrait.jpg")} alt="Cyril Adesegha" className="size-full object-cover" onError={() => setPhoto(false)} />
            ) : (
              <span className="grid size-full place-items-center font-display text-[120px] font-bold text-[#cbb8f5]">CA</span>
            )}
          </motion.div>
        </div>
      </section>

      <section className="frame">
        <div className="rule band grid gap-6 py-[120px] sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Clarity over clutter", "If it needs explaining, it needs redesigning."],
            ["Motion with a reason", "Animation should explain a change, not decorate it."],
            ["Practical creativity", "Ideas that can actually be built and maintained."],
            ["Finish the details", "The last ten percent is where it starts to feel right."],
          ].map(([t, d], k) => (
            <Rise key={t} delay={k * 0.06} className="flex min-h-[240px] flex-col justify-between bg-card p-8">
              <span className="font-display text-lg">0{k + 1}/</span>
              <span>
                <h2 className="h3">{t}</h2>
                <p className="mt-3 text-[15px]">{d}</p>
              </span>
            </Rise>
          ))}
        </div>
      </section>

      <WhatIDo onOpen={(s) => navigate(`/work/${s}`)} />
      <Timeline />
      <Toolkit />
    </>
  );
}

/* ---------- Contact ---------- */

export function ContactPage() {
  const [copied, setCopied] = useState<"idle" | "ok" | "fail">("idle");
  useTitle("Contact, Cyril Adesegha");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied("ok");
    } catch {
      setCopied("fail");
    }
    setTimeout(() => setCopied("idle"), 2400);
  };
  const links = [...site.links.filter((l) => l.url), { label: "My resume", url: resumeUrl }];
  return (
    <>
      <PageHero
        title="Let’s make something good."
        intro="Freelance and contract work, remote, worldwide. I’m based in Nigeria (GMT+1) and open to remote full-time UI/UX and graphic design roles."
      >
        <div className="mt-12 flex flex-wrap gap-3">
          <a href={`mailto:${site.email}`} className="btn btn-accent">Email me <ArrowUpRightIcon size={18} aria-hidden="true" /></a>
          <button type="button" onClick={copy} className="btn btn-dark" data-cursor="Copy">
            {copied === "ok" ? <CheckIcon size={18} aria-hidden="true" /> : <CopyIcon size={18} aria-hidden="true" />}
            {copied === "ok" ? "Copied" : "Copy email"}
          </button>
        </div>
        <p className="mt-3 min-h-6 text-sm text-muted" aria-live="polite">{copied === "fail" ? "Copy failed. The address is below." : ""}</p>
      </PageHero>

      <section className="frame">
        <div className="rule band py-[120px]">
          <p className="text-[13px] uppercase text-muted">Email</p>
          <a href={`mailto:${site.email}`} className="mt-3 block font-display text-[clamp(28px,5vw,72px)] font-medium break-all transition-colors hover:text-purple">
            {site.email}
          </a>
          <ul className="mt-16 grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
            {links.map((l) => (
              <li key={l.label}>
                <a
                  href={l.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex h-full items-center justify-between gap-4 bg-paper-2 px-7 py-8 transition-colors hover:bg-purple hover:text-purple-ink"
                >
                  <span className="font-display text-xl font-medium">{l.label}</span>
                  <ArrowUpRightIcon size={20} className="shrink-0 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Faq />
    </>
  );
}

/* ---------- 404 ---------- */

export function NotFoundPage() {
  useTitle("Page not found, Cyril Adesegha");
  return (
    <PageHero title="This page doesn’t exist." intro="The link may be old, or the page has moved.">
      <div className="mt-10 flex flex-wrap gap-3">
        <Link to="/" className="btn btn-accent">Go home</Link>
        <Link to="/work" className="btn btn-dark">See the work</Link>
      </div>
    </PageHero>
  );
}
