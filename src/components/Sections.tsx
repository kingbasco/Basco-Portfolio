import { ArrowUpRightIcon, CheckIcon, CopyIcon } from "@phosphor-icons/react";
import { motion } from "motion/react";
import { useState, type ReactNode } from "react";
import { credits, experience, site, tools } from "../content";
import { Magnetic } from "./Cursor";

const ease = [0.16, 1, 0.3, 1] as const;
const asset = (p: string) => `${import.meta.env.BASE_URL}${p}`;

function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.9, delay, ease }}
    >
      {children}
    </motion.div>
  );
}

export function About() {
  const [photo, setPhoto] = useState(true);
  return (
    <section id="about" className="band grid items-center gap-[clamp(40px,6vw,96px)] py-[clamp(90px,11vw,160px)] md:grid-cols-[0.8fr_1.2fr]">
      <Reveal className="relative max-w-[420px]">
        <div className="relative grid aspect-[4/5] place-items-center overflow-hidden rounded-[32px] bg-purple">
          {photo ? (
            <img src={asset("portrait.jpg")} alt="Cyril Adesegha" className="absolute inset-0 size-full object-cover" onError={() => setPhoto(false)} />
          ) : (
            <span className="display text-[clamp(90px,14vw,190px)] text-purple-ink/90">CA</span>
          )}
        </div>
        <motion.span
          className="display-md absolute -right-3 bottom-8 rounded-full bg-sun px-5 py-3 text-[17px] text-[#16121D] shadow-[0_16px_30px_-14px_rgb(40_14_90/0.5)]"
          initial={{ rotate: -10 }}
          animate={{ rotate: [-10, 3, -10] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        >
          aka Basco
        </motion.span>
      </Reveal>

      <div>
        <Reveal><h2 className="display text-[clamp(44px,7vw,112px)]">Hi, I’m Cyril.</h2></Reveal>
        <Reveal delay={0.08} className="mt-8 grid max-w-[58ch] gap-5 text-[clamp(17px,1.3vw,19px)]">
          <p>
            Most people call me Basco. I’m a product designer and creative technologist with a computer science degree from FUTA,
            and I’ve been designing since 2016.
          </p>
          <p>
            I also edit video and build motion. At Zent, that meant designing the merchant dashboard and making the explainers for its
            launch. In my own work, it means testing AI tools on real edits and showing where I still had to make the call myself.
          </p>
        </Reveal>
        <Reveal delay={0.16} className="mt-10 grid gap-x-8 gap-y-5 sm:grid-cols-2">
          {[
            ["Clarity over clutter", "If it needs explaining, it needs redesigning."],
            ["Motion with a reason", "Animation should explain a change, not decorate it."],
            ["Practical creativity", "Ideas that can actually be built and maintained."],
            ["Finish the details", "The last ten percent is where it starts to feel right."],
          ].map(([t, d]) => (
            <div key={t} className="border-l-2 border-purple pl-4">
              <p className="font-semibold">{t}</p>
              <p className="text-[15px] text-muted">{d}</p>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

export function Experience() {
  return (
    <section id="experience" className="band bg-paper-2 py-[clamp(90px,11vw,160px)]">
      <Reveal><h2 className="display mb-[clamp(36px,5vw,64px)] text-[clamp(44px,8vw,128px)]">Experience</h2></Reveal>
      <ul>
        {experience.map((e) => (
          <li key={e.org} className="group relative isolate border-b border-line first:border-t">
            <span className="absolute inset-0 -z-10 origin-bottom scale-y-0 rounded-2xl bg-ink transition-transform duration-500 ease-out-expo group-hover:scale-y-100" aria-hidden="true" />
            <div className="grid gap-x-6 gap-y-1 px-1 py-6 transition-[color,padding] duration-500 ease-out-expo group-hover:px-5 group-hover:text-paper md:grid-cols-[1.1fr_1fr_1.4fr_auto] md:items-baseline">
              <span className="display-md text-[clamp(19px,1.8vw,25px)]">{e.org}</span>
              <span className="font-medium">{e.role}</span>
              <span className="text-[15px] text-muted transition-colors group-hover:text-paper/70">{e.what}</span>
              <span className="text-sm font-semibold tabular-nums md:text-right">{e.when}</span>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-[clamp(56px,7vw,96px)] grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1.4fr_0.8fr]">
        {Object.entries(tools).map(([group, list]) => (
          <div key={group} className="rounded-3xl bg-card p-6">
            <p className="display-md mb-4 text-lg">{group}</p>
            <div className="flex flex-wrap gap-1.5">{list.map((t) => <span key={t} className="tag">{t}</span>)}</div>
          </div>
        ))}
      </div>

      <div className="mt-14">
        <p className="mb-3 text-[15px] text-muted">Also designed for</p>
        <p className="display-md max-w-[1100px] text-[clamp(18px,2vw,26px)] leading-[1.5] text-ink/80">
          {credits.join(", ")}.
        </p>
        <p className="mt-6 text-[15px] text-muted">B.Tech. Computer Science, Federal University of Technology, Akure.</p>
      </div>
    </section>
  );
}

export function Contact() {
  const [copied, setCopied] = useState<"idle" | "ok" | "fail">("idle");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied("ok");
    } catch {
      setCopied("fail");
    }
    setTimeout(() => setCopied("idle"), 2400);
  };
  return (
    <section id="contact" className="band overflow-hidden bg-purple py-[clamp(100px,13vw,190px)] text-center text-purple-ink">
      <p className="mb-6 text-lg opacity-85">Have a product, a brand or a role in mind?</p>
      <h2 className="display mx-auto max-w-[14ch] text-[clamp(46px,10vw,168px)]">Let’s make something good.</h2>
      <div className="mt-12 flex flex-wrap items-center justify-center gap-3">
        <Magnetic strength={0.2}>
          <button
            type="button"
            onClick={copy}
            data-cursor="Copy"
            className="flex items-center gap-3 rounded-full px-7 py-4 shadow-[inset_0_0_0_1.5px_currentColor] transition-colors hover:bg-purple-ink hover:text-purple"
          >
            <span className="display-md text-[clamp(16px,2.2vw,26px)] [overflow-wrap:anywhere]">{site.email}</span>
            {copied === "ok" ? <CheckIcon size={22} weight="bold" /> : <CopyIcon size={22} />}
          </button>
        </Magnetic>
      </div>
      <p className="mt-3 min-h-6 text-sm opacity-80" aria-live="polite">
        {copied === "ok" ? "Email address copied." : copied === "fail" ? "Copy failed. Select the address above instead." : "Click the address to copy it."}
      </p>
      <ul className="mt-10 flex flex-wrap justify-center gap-2.5">
        <li>
          <a href={`mailto:${site.email}`} className="pill bg-purple-ink text-purple hover:opacity-90">Write an email</a>
        </li>
        {site.links.filter((l) => l.url).map((l) => (
          <li key={l.label}>
            <a href={l.url} target="_blank" rel="noopener noreferrer" className="pill bg-white/12 hover:bg-purple-ink hover:text-purple">
              {l.label} <ArrowUpRightIcon size={16} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
