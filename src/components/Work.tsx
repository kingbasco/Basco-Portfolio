import { ArrowUpRightIcon } from "@phosphor-icons/react";
import { motion } from "motion/react";
import { projects } from "../content";
import { Poster } from "./Poster";

const ease = [0.16, 1, 0.3, 1] as const;
const featured = projects.filter((p) => p.featured);
const archived = projects.filter((p) => !p.featured);

/* Asymmetric rhythm: wide/narrow, then narrow/wide, with mixed shapes. */
const layout = [
  "md:col-span-7 aspect-[5/4]",
  "md:col-span-5 aspect-[4/5] md:mt-28",
  "md:col-span-5 aspect-[4/5]",
  "md:col-span-7 aspect-[5/4] md:mt-24",
  "md:col-span-7 aspect-[5/4]",
  "md:col-span-5 aspect-[4/5] md:mt-28",
];

export function Work({ onOpen }: { onOpen: (slug: string) => void }) {
  return (
    <section id="work" className="band pb-[clamp(90px,11vw,160px)] pt-[clamp(40px,6vw,80px)]">
      <motion.h2
        className="display mb-[clamp(36px,5vw,72px)] text-[clamp(44px,8vw,128px)]"
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.9, ease }}
      >
        Selected work
      </motion.h2>

      <div className="grid grid-cols-1 gap-x-[clamp(18px,2.4vw,36px)] gap-y-[clamp(40px,5vw,72px)] md:grid-cols-12">
        {featured.map((p, i) => {
          const [span, ratio, offset] = layout[i % layout.length].split(" ");
          return (
            <motion.a
              key={p.slug}
              href={`#work-${p.slug}`}
              onClick={(e) => { e.preventDefault(); onOpen(p.slug); }}
              data-cursor="View"
              className={`group block ${span} ${offset ?? ""}`}
              initial={{ opacity: 0, y: 60 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 1, ease }}
            >
              <motion.div layoutId={`poster-${p.slug}`} className={`overflow-hidden rounded-[28px] ${ratio}`} transition={{ duration: 0.8, ease }}>
                <div className="size-full transition-transform duration-[1200ms] ease-out-expo group-hover:scale-[1.04]">
                  <Poster title={p.title} kind={p.kind} palette={p.palette} shape={p.shape} cover={p.cover} />
                </div>
              </motion.div>
              <div className="flex items-start justify-between gap-4 px-1 pt-5">
                <div>
                  <h3 className="display-md text-[clamp(20px,1.9vw,28px)]">{p.summary}</h3>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {p.disciplines.map((d) => <span key={d} className="tag">{d}</span>)}
                  </div>
                </div>
                <span className="grid size-12 shrink-0 place-items-center rounded-full shadow-[inset_0_0_0_1.5px_var(--ink)] transition-all duration-500 group-hover:-rotate-12 group-hover:bg-purple group-hover:text-purple-ink group-hover:shadow-none">
                  <ArrowUpRightIcon size={20} aria-hidden="true" />
                </span>
              </div>
            </motion.a>
          );
        })}
      </div>

      <h3 className="display-md mb-4 mt-[clamp(80px,10vw,140px)] text-[clamp(24px,2.6vw,36px)]">More projects</h3>
      <ul className="border-t border-line">
        {archived.map((p) => (
          <li key={p.slug} className="border-b border-line">
            <button
              type="button"
              onClick={() => onOpen(p.slug)}
              data-peek={p.slug}
              className="group grid w-full grid-cols-[auto_1fr_auto] items-center gap-4 py-6 text-left transition-[padding,color] duration-500 ease-out-expo hover:pl-4 hover:text-purple md:grid-cols-[1.3fr_1fr_auto]"
            >
              <span className="size-14 overflow-hidden rounded-xl md:hidden" aria-hidden="true">
                <Poster title="" palette={p.palette} shape={p.shape} cover={p.cover} size="peek" />
              </span>
              <span>
                <span className="display-md block text-[clamp(20px,2.8vw,40px)]">{p.title}</span>
                <span className="text-[15px] text-muted md:hidden">{p.kind}</span>
              </span>
              <span className="hidden text-[15px] text-muted md:block">{p.kind}</span>
              <span className="whitespace-nowrap rounded-full bg-lilac px-3 py-1.5 text-[13px] font-semibold text-ink">{p.status}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
