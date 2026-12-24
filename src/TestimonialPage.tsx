import { UserIcon, XIcon } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import received from "../content/testimonials.json";
import { BtnInner } from "./components/fx";
import { DotTitle } from "./components/Motion";
import { content } from "./content";

const MAX = 600;
const ease = [0.16, 1, 0.3, 1] as const;
const up = { off: { opacity: 0, y: 24 }, on: { opacity: 1, y: 0, transition: { duration: 0.6, ease } } };
const input = "mt-3 w-full bg-paper-2 px-6 py-5 font-mono text-base text-ink transition-[box-shadow,background-color] duration-300 placeholder:text-muted/70 hover:bg-card focus:bg-card focus:shadow-[inset_0_-2px_0_var(--purple)] focus:outline-none";

/** Crop to a small square so the photo sends quickly on any connection. */
async function square(file: File): Promise<string> {
  const img = await createImageBitmap(file);
  const s = Math.min(img.width, img.height);
  const c = document.createElement("canvas");
  c.width = c.height = Math.min(320, s);
  // faces sit in the upper part of tall photos
  c.getContext("2d")!.drawImage(img, (img.width - s) / 2, (img.height - s) * 0.25, s, s, 0, 0, c.width, c.height);
  img.close();
  return c.toDataURL("image/jpeg", 0.88);
}

async function digest(s: string) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}

/** The private page Basco sends people so they can write a testimonial. */
export default function TestimonialPage() {
  const { key = "" } = useParams();
  const t = content.pages.testimonial;
  const [open, setOpen] = useState<boolean | null>(null);
  const [f, setF] = useState({ name: "", role: "", company: "", quote: "" });
  const [photo, setPhoto] = useState("");
  const [consent, setConsent] = useState(false);
  const [hp, setHp] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [err, setErr] = useState("");
  const shownAt = useRef(Date.now());
  const pick = useRef<HTMLInputElement>(null);

  useEffect(() => { document.title = `${t.title} | Cyril Adesegha`; }, [t.title]);
  // The server has the last word; this only saves someone from writing into a dead link.
  useEffect(() => { void digest(key).then((h) => setOpen(!!key && h === received.keyHash), () => setOpen(!!key)); }, [key]);

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("sending");
    setErr("");
    try {
      const res = await fetch("/api/testimonial", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...f, key, consent, website: hp, shownAt: shownAt.current, photo: photo.split(",")[1] || undefined }),
      });
      const d = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(d.error || "That didn’t go through. Please try again in a minute.");
      setState("sent");
      window.scrollTo({ top: 0 });
    } catch (x) {
      setState("idle");
      setErr(x instanceof TypeError ? "You seem to be offline. Your words are still here, so try again when you’re connected." : (x as Error).message);
    }
  };

  return (
    <section className="frame relative overflow-hidden pt-[136px] lg:pt-[92px]">
      <div className="pointer-events-none absolute -left-40 -top-40 size-[900px] rounded-full opacity-60" style={{ background: "radial-gradient(closest-side, color-mix(in srgb, var(--purple) 22%, transparent), transparent)" }} aria-hidden="true" />
      <div className="relative mx-auto max-w-[820px] px-6 pb-[120px] pt-24">
        <AnimatePresence mode="wait">
          {state === "sent" ? (
            <motion.div key="sent" className="grid min-h-[46vh] content-center text-center" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }} role="status">
              <DotTitle text={t.sentTitle} className="dot text-[clamp(44px,5.6vw,76px)] leading-[1.1]" />
              <p className="mx-auto mt-6 max-w-[48ch]">{t.sent}</p>
              <p className="mt-8"><a href="/#stories" className="btn btn-accent inline-flex"><BtnInner>See my site</BtnInner></a></p>
            </motion.div>
          ) : open === false ? (
            <motion.div key="closed" className="grid min-h-[46vh] content-center text-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <h1 className="dot text-[clamp(38px,5vw,64px)] leading-[1.1]">This link isn’t active</h1>
              <p className="mx-auto mt-6 max-w-[48ch]">Check that you opened the whole link, or ask me for a new one.</p>
            </motion.div>
          ) : (
            <motion.div key="form" exit={{ opacity: 0, y: -16 }}>
              <div className="text-center">
                <DotTitle text={t.title} className="dot text-[clamp(44px,5.6vw,76px)] leading-[1.1]" />
                <p className="mx-auto mt-6 max-w-[52ch]">{t.intro}</p>
              </div>
              <motion.form onSubmit={submit} className="mt-12 grid gap-6" initial="off" animate="on" variants={{ on: { transition: { staggerChildren: 0.07, delayChildren: 0.2 } } }}>
                <motion.label variants={up} className="font-display">Your testimonial
                  <span className="mt-1 block text-[15px] font-normal text-muted">{t.hint}</span>
                  <textarea value={f.quote} onChange={set("quote")} required minLength={20} maxLength={MAX} rows={6} className={`${input} resize-y leading-relaxed`} />
                  <span className="mt-2 block text-right font-mono text-[13px] font-normal tabular-nums text-muted">{f.quote.length} / {MAX}</span>
                </motion.label>
                <motion.label variants={up} className="font-display">Your name<input value={f.name} onChange={set("name")} required minLength={2} maxLength={80} autoComplete="name" className={input} /></motion.label>
                <motion.div variants={up} className="grid gap-6 sm:grid-cols-2">
                  <label className="font-display">Your role<input value={f.role} onChange={set("role")} required maxLength={70} autoComplete="organization-title" placeholder="Founder" className={input} /></label>
                  <label className="font-display">Company or project<input value={f.company} onChange={set("company")} maxLength={70} autoComplete="organization" className={input} /></label>
                </motion.div>
                <motion.div variants={up} className="flex items-center gap-5 bg-paper-2 p-5">
                  <span className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-full bg-card text-muted">
                    {photo ? <img src={photo} alt="Your photo" className="size-full object-cover" /> : <UserIcon size={26} aria-hidden="true" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display">Your photo <span className="text-muted">(optional)</span></span>
                    <button type="button" onClick={() => pick.current?.click()} className="link-underline mt-1 min-h-8 text-[15px] text-purple">{photo ? "Change photo" : "Add a photo"}</button>
                  </span>
                  {photo && <button type="button" onClick={() => setPhoto("")} aria-label="Remove photo" className="grid size-11 place-items-center hover:text-purple"><XIcon size={18} /></button>}
                  <input ref={pick} type="file" accept="image/*" className="hidden" aria-label="Your photo" onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (file) square(file).then((p) => { setPhoto(p); setErr(""); }, () => setErr("That photo couldn’t be opened. Try another one, or send without a photo."));
                  }} />
                </motion.div>
                <motion.label variants={up} className="flex cursor-pointer items-start gap-3 text-[15px]">
                  <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} required className="mt-1 size-5 shrink-0 accent-[var(--purple)]" />
                  <span>{t.consent}</span>
                </motion.label>
                <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" name="website" value={hp} onChange={(e) => setHp(e.target.value)} />
                <motion.button variants={up} whileTap={{ scale: 0.98 }} type="submit" disabled={state === "sending" || open === null} className="btn btn-accent w-full disabled:opacity-70"><BtnInner>{state === "sending" ? "Sending…" : t.button}</BtnInner></motion.button>
                {err && <p role="alert" className="text-center text-[15px] text-ink"><span className="bg-paper-2 px-3 py-2">{err}</span></p>}
              </motion.form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
