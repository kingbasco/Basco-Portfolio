/* Page-level routes, laid out like the Noirspace template:
   Home, Works, a page per project, About, Blog, a page per post, Contact. */
import { ArrowUpRightIcon, CheckIcon, LinkSimpleIcon, AsteriskIcon } from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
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
import { posts, projects, site } from "./content";
import type { Post, Project, Reel } from "./types";

const ease = [0.16, 1, 0.3, 1] as const;
const asset = (p: string) => `${import.meta.env.BASE_URL}${p}`;

function useTitle(title: string) {
  useEffect(() => {
    document.title = title;
  }, [title]);
}

/* ---------- shared: page title with wave lines and breadcrumb ---------- */

function PageTitle({ crumb, title, sub }: { crumb: { label: string; to?: string }[]; title: string; sub?: string }) {
  return (
    <section className="frame pt-[136px] lg:pt-[92px]">
      <div className="relative flex min-h-[520px] flex-col items-center justify-center overflow-hidden px-6 text-center lg:min-h-[600px]">
        <WaveLines />
        <nav aria-label="Breadcrumb" className="relative flex items-center gap-3">
          <Link to="/" className="transition-colors hover:text-purple"><Roll text="Home" className="roll-plain" /></Link>
          {crumb.map((c) => (
            <span key={c.label} className="flex items-center gap-3">
              <span className="font-display text-sm" aria-hidden="true">/</span>
              {c.to ? <Link to={c.to} className="transition-colors hover:text-purple">{c.label}</Link> : <span aria-current="page">{c.label}</span>}
            </span>
          ))}
        </nav>
        <motion.h1
          className="relative mt-6 max-w-[18ch] font-display text-[clamp(40px,5vw,64px)] font-semibold leading-[1.2] text-balance"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease }}
        >
          {title}
        </motion.h1>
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
              on ? "bg-purple text-purple-ink" : "bg-paper-2 hover:bg-card hover:text-purple"
            }`}
          >
            {on && <CheckIcon size={18} aria-hidden="true" />}
            {o}
          </button>
        );
      })}
    </div>
  );
}

/* ---------- shared: project card (hover fills with the accent) ---------- */

function ProjectCard({ p }: { p: Project }) {
  return (
    <Link to={`/work/${p.slug}`} data-cursor="View" className="group block bg-paper-2 p-8 transition-colors duration-500 ease-out-expo hover:bg-purple">
      <div className="aspect-square overflow-hidden">
        <div className="size-full transition-transform duration-[1200ms] ease-out-expo group-hover:scale-[1.05]">
          <Poster title={p.title} kind={p.kind} palette={p.palette} shape={p.shape} cover={p.cover} />
        </div>
      </div>
      <div className="flex items-center justify-between gap-4 pt-6">
        <h3 className="h3 transition-colors duration-500 group-hover:text-purple-ink">{p.title}</h3>
        <p className="shrink-0 font-display text-sm font-medium transition-colors duration-500 group-hover:text-purple-ink">/ {p.category}</p>
      </div>
    </Link>
  );
}

/* ---------- Home ---------- */

export function HomePage({ ready, onPlayReel, onPlay }: { ready: boolean; onPlayReel: () => void; onPlay: (r: Reel) => void }) {
  const navigate = useNavigate();
  useTitle("Cyril Adesegha, designer & creative technologist");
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
    <section className="frame">
      <div className="rule band py-[120px]">
        <SectionHead title="Behind the Pixels" link={{ label: "View All", href: "/blog" }} />
        <div className="grid gap-8 md:grid-cols-3">
          {posts.slice(0, 3).map((p) => <PostCard key={p.slug} post={p} compact />)}
        </div>
      </div>
    </section>
  );
}

/* ---------- Works ---------- */

const categories = ["All", "Product", "Ecommerce", "Branding", "Motion", "Research"] as const;
type Cat = (typeof categories)[number];

export function WorkPage() {
  const [cat, setCat] = useState<Cat>("All");
  useTitle("Works, Cyril Adesegha");
  const list = projects.filter((p) => cat === "All" || p.category === cat);
  return (
    <>
      <PageTitle crumb={[{ label: "Works" }]} title="Works Crafted with Purpose" />
      <section className="frame">
        <div className="rule band py-[60px]">
          <Filters options={[...categories]} value={cat} onChange={setCat} />
          <motion.div layout className="mt-8 grid gap-8 md:grid-cols-2">
            <AnimatePresence mode="popLayout">
              {list.map((p) => (
                <motion.div
                  key={p.slug}
                  layout
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.5, ease }}
                >
                  <ProjectCard p={p} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
          {list.length === 0 && <p className="mt-10 text-muted">Nothing in this category yet.</p>}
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

export function CaseStudyPage() {
  const { slug } = useParams();
  const project = projects.find((p) => p.slug === slug);
  useTitle(project ? `${project.title}, Cyril Adesegha` : "Project not found");
  if (!project) return <NotFoundPage />;

  const others = projects.filter((p) => p.slug !== project.slug && p.featured).slice(0, 2);
  const site_ = project.links[0];

  return (
    <article key={project.slug}>
      <section className="frame pt-[136px] lg:pt-[92px]">
        <div className="px-4 pb-14 pt-20 md:px-8 md:pt-24">
          <motion.h1
            className="font-display text-[clamp(38px,4.6vw,52px)] font-semibold leading-[1.15]"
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
            className="aspect-[4/3] overflow-hidden md:aspect-[1130/500]"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.2, ease }}
          >
            <Poster title={project.title} kind={project.kind} palette={project.palette} shape={project.shape} cover={project.cover} size="hero" />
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
          {project.note && <p className="mt-6 max-w-[70ch] text-[15px] text-muted">Note: {project.note}</p>}
          <div className="mt-6 flex flex-wrap gap-2">{project.stack.map((s) => <span key={s} className="tag">{s}</span>)}</div>
        </div>
      </section>

      <section className="frame">
        <div className="rule px-4 py-[84px] md:px-8">
          <div className="mb-10 flex justify-end">
            <Link to="/work" className="link-arrow"><span>All Work</span><span><ArrowUpRightIcon size={18} aria-hidden="true" /></span></Link>
          </div>
          <div className="grid gap-8 md:grid-cols-2">{others.map((p) => <ProjectCard key={p.slug} p={p} />)}</div>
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
      <PageTitle crumb={[{ label: "About" }]} title="Hi, I’m Cyril. Most people call me Basco." />
      <section className="frame">
        <div className="rule band grid items-center gap-14 py-[120px] lg:grid-cols-[1.2fr_0.8fr]">
          <Rise className="grid max-w-[60ch] gap-5">
            <p>
              I’m a product designer and creative technologist in Nigeria with a computer science degree from FUTA, and I’ve been designing
              since 2016.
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
              <a href={resumeUrl} target="_blank" rel="noopener noreferrer" className="btn btn-accent"><BtnInner>My resume</BtnInner></a>
              <Link to="/contact" className="btn btn-dark"><BtnInner>Get in touch</BtnInner></Link>
            </div>
          </Rise>
          <Rise delay={0.1} className="relative mx-auto aspect-[4/5] w-full max-w-[420px] overflow-hidden bg-[#1d1430]">
            {photo ? (
              <img src={asset("portrait.jpg")} alt="Cyril Adesegha" className="size-full object-cover" onError={() => setPhoto(false)} />
            ) : (
              <span className="grid size-full place-items-center font-display text-[120px] font-bold text-[#cbb8f5]">CA</span>
            )}
          </Rise>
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

function PostCard({ post, compact = false }: { post: Post; compact?: boolean }) {
  const cover = projects.find((p) => p.slug === post.coverFrom)!;
  if (compact) {
    return (
      <Link to={`/blog/${post.slug}`} data-cursor="Read" className="group block">
        <div className="aspect-[4/3] overflow-hidden">
          <div className="size-full transition-transform duration-[1200ms] ease-out-expo group-hover:scale-[1.05]">
            <Poster title="" palette={cover.palette} shape={cover.shape} cover={cover.cover} size="peek" />
          </div>
        </div>
        <p className="mt-5 text-muted">{post.date}</p>
        <h3 className="mt-2 font-display text-[clamp(20px,1.8vw,26px)] font-medium leading-snug transition-colors group-hover:text-purple">{post.title}</h3>
      </Link>
    );
  }
  return (
    <Link to={`/blog/${post.slug}`} data-cursor="Read" className="group grid gap-6 bg-paper-2 p-4 md:grid-cols-2 md:gap-4">
      <div className="aspect-[4/3] overflow-hidden">
        <div className="size-full transition-transform duration-[1200ms] ease-out-expo group-hover:scale-[1.05]">
          <Poster title="" palette={cover.palette} shape={cover.shape} cover={cover.cover} size="peek" />
        </div>
      </div>
      <div className="flex flex-col justify-between gap-8 p-2 md:p-4">
        <div className="flex items-start justify-between gap-4">
          <p className="text-muted">{post.date}</p>
          <span className="grid size-9 place-items-center transition-colors duration-300 group-hover:bg-purple group-hover:text-purple-ink">
            <ArrowUpRightIcon size={20} aria-hidden="true" />
          </span>
        </div>
        <h3 className="max-w-[24ch] font-display text-[clamp(22px,2vw,28px)] font-medium leading-snug">{post.title}</h3>
      </div>
    </Link>
  );
}

export function BlogPage() {
  const [tag, setTag] = useState("All");
  useTitle("Blog, Cyril Adesegha");
  const list = posts.filter((p) => tag === "All" || p.tags.includes(tag));
  return (
    <>
      <PageTitle crumb={[{ label: "Blog" }]} title="Behind the Design" />
      <section className="frame">
        <div className="rule band py-[60px]">
          <Filters options={tagsAll} value={tag} onChange={setTag} />
          <div className="mt-8 grid gap-6">
            <AnimatePresence mode="popLayout">
              {list.map((p) => (
                <motion.div key={p.slug} layout initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease }}>
                  <PostCard post={p} />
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
  useTitle(post ? `${post.title}, Cyril Adesegha` : "Post not found");
  if (!post) return <NotFoundPage />;
  const cover = projects.find((p) => p.slug === post.coverFrom)!;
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
            <Link to="/blog" className="link-arrow"><span>View All</span><span><ArrowUpRightIcon size={18} aria-hidden="true" /></span></Link>
          </div>
          <div className="grid gap-8 md:grid-cols-2">{related.map((p) => <PostCard key={p.slug} post={p} compact />)}</div>
        </div>
      </section>
    </article>
  );
}

/* ---------- Contact ---------- */

/* Greeting bubble that cycles "hello" through many languages. The old word grows and fades out, the new one springs in. */
const hellos = [
  ["Hello!", "en"], ["Hallo!", "de"], ["Bonjour!", "fr"], ["¡Hola!", "es"], ["Ciao!", "it"], ["Olá!", "pt"], ["Bawo!", "yo"],
  ["Nnọọ!", "ig"], ["Sannu!", "ha"], ["Jambo!", "sw"], ["Sawubona!", "zu"], ["Akwaaba!", "ak"], ["Salut!", "ro"], ["Hej!", "sv"],
  ["Hoi!", "nl"], ["Ahoj!", "cs"], ["Cześć!", "pl"], ["Merhaba!", "tr"], ["Γειά!", "el"], ["Привет!", "ru"], ["Shalom!", "he"],
  ["مرحبا!", "ar"], ["Salaam!", "fa"], ["नमस्ते!", "hi"], ["Vanakkam!", "ta"], ["Kamusta!", "tl"], ["Xin chào!", "vi"],
  ["สวัสดี!", "th"], ["你好!", "zh"], ["こんにちは!", "ja"], ["안녕!", "ko"], ["Aloha!", "haw"], ["Kia ora!", "mi"], ["Halo!", "id"],
] as const;

function HelloSticker() {
  const [i, setI] = useState(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    const id = window.setInterval(() => setI((n) => (n + 1) % hellos.length), 2200);
    return () => window.clearInterval(id);
  }, []);
  const [word, lang] = hellos[i];
  return (
    <div className="relative mx-auto grid h-[120px] place-items-center" aria-label="Hello in many languages" role="img">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={word}
          lang={lang}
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
  const [sent, setSent] = useState(false);
  useTitle("Contact, Cyril Adesegha");
  const field = (k: keyof typeof form) => ({
    id: `c-${k}`,
    value: form[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value }),
  });
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const body = [`Name: ${form.name}`, `Email: ${form.email}`, form.phone ? `Phone: ${form.phone}` : null, "", form.message].filter((x) => x !== null).join("\n");
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(`Project enquiry from ${form.name}`)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };
  const input = "mt-3 w-full bg-paper-2 px-6 py-5 font-mono text-base text-ink placeholder:text-muted/70 focus:outline-2 focus:outline-purple";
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
        <motion.h1
          className="mt-10 font-display text-[clamp(40px,5vw,64px)] font-semibold leading-[1.15]"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.1, ease }}
        >
          Say Hi! and tell me about your idea
        </motion.h1>
        <p className="mt-6">Have a product, a brand or a role in mind? Reach out and let’s chat.</p>

        <form onSubmit={submit} className="mt-10 grid gap-6 text-left">
          <label htmlFor="c-name" className="font-display">Your Name<input {...field("name")} required placeholder="Jane Smith" className={input} /></label>
          <label htmlFor="c-email" className="font-display">Email Address<input {...field("email")} required type="email" placeholder="sample@company.com" className={input} /></label>
          <label htmlFor="c-phone" className="font-display">Phone Number<input {...field("phone")} type="tel" placeholder="e.g. +1 234 567 8900" className={input} /></label>
          <label htmlFor="c-message" className="font-display">Message<textarea {...field("message")} required rows={5} placeholder="Your Message" className={input} /></label>
          <button type="submit" className="btn btn-accent w-full"><BtnInner>Submit</BtnInner></button>
          <p className="text-center text-[13px] text-muted" aria-live="polite">
            {sent ? "Your email app should now be open with the message ready to send." : `Submitting opens your email app addressed to ${site.email}.`}
          </p>
        </form>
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
    <>
      <PageTitle crumb={[{ label: "404" }]} title="This page doesn’t exist." sub="The link may be old, or the page has moved." />
      <section className="frame">
        <div className="rule flex flex-wrap justify-center gap-3 py-16">
          <Link to="/" className="btn btn-accent"><BtnInner>Go home</BtnInner></Link>
          <Link to="/work" className="btn btn-dark"><BtnInner>See the work</BtnInner></Link>
        </div>
      </section>
    </>
  );
}
