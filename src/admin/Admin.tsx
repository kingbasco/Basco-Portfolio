/* The admin: sign in, edit every part of the site, preview it live, publish. */
import {
  ArrowCounterClockwiseIcon,
  ArrowLeftIcon,
  ArrowSquareOutIcon,
  CheckCircleIcon,
  CircleNotchIcon,
  CopyIcon,
  EyeIcon,
  EyeSlashIcon,
  ListIcon,
  LockKeyIcon,
  PlusIcon,
  RocketLaunchIcon,
  SignOutIcon,
  TrashIcon,
  WarningCircleIcon,
  XIcon,
} from "@phosphor-icons/react";
import { AnimatePresence, motion, Reorder } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { BascoIcon, BascoLogo } from "../components/Brand";
import { BtnInner, WaveLines } from "../components/fx";
import { Poster } from "../components/Poster";
import { DRAFT_KEY } from "../content";
import type { SiteContent } from "../types";
import { api, type Setup } from "./api";
import { Fields, getIn, inputCls, previewSrc, setIn } from "./fields";
import { Received } from "./Received";
import { groups, sections, type Section } from "./schema";

const ease = [0.16, 1, 0.3, 1] as const;
const clone = <T,>(v: T): T => structuredClone(v);
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/* ---------- toasts ---------- */
type Toast = { id: number; tone: "ok" | "err" | "info"; text: string };
function Toasts({ items, onClose }: { items: Toast[]; onClose: (id: number) => void }) {
  return (
    <div className="pointer-events-none fixed bottom-6 left-1/2 z-[60] grid w-[min(92vw,440px)] -translate-x-1/2 gap-2">
      <AnimatePresence>
        {items.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 30, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            className={`pointer-events-auto flex items-start gap-3 px-4 py-3.5 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.6)] ${t.tone === "err" ? "bg-[#3a1418] text-[#ffd6d6]" : t.tone === "ok" ? "bg-purple text-purple-ink" : "bg-card text-ink"}`}
          >
            {t.tone === "err" ? <WarningCircleIcon size={20} className="mt-0.5 shrink-0" /> : <CheckCircleIcon size={20} weight="fill" className="mt-0.5 shrink-0" />}
            <p className="flex-1 text-[14px] leading-snug">{t.text}</p>
            <button type="button" onClick={() => onClose(t.id)} aria-label="Dismiss" className="opacity-70 hover:opacity-100"><XIcon size={16} /></button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

/* ---------- sign in ---------- */
function Login({ setup, onIn }: { setup: Setup | null; onIn: () => void }) {
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr("");
    const r = await api.login(pw);
    setBusy(false);
    if (r.ok) onIn();
    else setErr(r.error);
  };
  return (
    <div className="relative grid min-h-[100dvh] place-items-center overflow-hidden px-5">
      <WaveLines />
      <div className="pointer-events-none absolute -left-40 -top-40 size-[900px] rounded-full opacity-60" style={{ background: "radial-gradient(closest-side, color-mix(in srgb, var(--purple) 22%, transparent), transparent)" }} aria-hidden="true" />
      <motion.form
        onSubmit={submit}
        className="relative w-full max-w-[440px] bg-paper-2/90 p-8 backdrop-blur-md md:p-10"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease }}
      >
        <BascoLogo className="h-7 w-auto" />
        <h1 className="dot mt-10 text-[clamp(44px,6vw,64px)] leading-none">Admin</h1>
        <p className="mt-3 text-muted">Sign in to edit your site.</p>
        <label htmlFor="pw" className="mt-8 block font-display text-[15px]">Password</label>
        <div className="relative mt-2">
          <LockKeyIcon size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
          <input id="pw" type={show ? "text" : "password"} value={pw} onChange={(e) => setPw(e.target.value)} autoFocus autoComplete="current-password" className={`${inputCls} pl-11 pr-12`} />
          <button type="button" onClick={() => setShow((v) => !v)} className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center text-muted hover:text-ink" aria-label={show ? "Hide password" : "Show password"}>
            {show ? <EyeSlashIcon size={18} /> : <EyeIcon size={18} />}
          </button>
        </div>
        <AnimatePresence>
          {err && (
            <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto", x: [0, -8, 8, -4, 0] }} exit={{ opacity: 0, height: 0 }} className="mt-3 text-[14px] text-[#ff8f8f]">{err}</motion.p>
          )}
        </AnimatePresence>
        <button type="submit" disabled={busy || !pw} className="btn btn-accent mt-6 w-full disabled:opacity-60">
          <BtnInner>{busy ? "Signing in…" : "Sign in"}</BtnInner>
        </button>
        {setup && !setup.password && (
          <p className="mt-6 border-l-2 border-purple pl-3 text-[13px] text-muted">The admin password isn’t set up yet. Add ADMIN_PASSWORD in Vercel (see the setup guide), then redeploy.</p>
        )}
      </motion.form>
    </div>
  );
}

/* ---------- live preview ---------- */
function Preview({ route, anchor, nonce, onClose }: { route: string; anchor?: string; nonce: number; onClose: () => void }) {
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  // jump to the section once when it changes; later reloads keep the scroll position instead
  const [hash, setHash] = useState(anchor ?? "");
  const first = useRef(true);
  useEffect(() => { setHash(anchor ?? ""); }, [anchor, route]);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    setHash("");
  }, [nonce]);
  const src = `${route}?preview=1&v=${nonce}${hash ? `#${hash}` : ""}`;
  return (
    <motion.aside
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={{ duration: 0.6, ease }}
      className="fixed inset-y-0 right-0 z-40 flex w-full flex-col border-l border-line bg-paper xl:sticky xl:inset-auto xl:top-0 xl:z-0 xl:h-[100dvh] xl:w-[44vw] xl:shrink-0"
    >
      <div className="flex items-center gap-2 border-b border-line px-4 py-3">
        <span className="size-2 animate-pulse rounded-full bg-purple" aria-hidden="true" />
        <span className="font-mono text-[12px] uppercase tracking-[0.04em] text-muted">Preview, not published</span>
        <div className="ml-auto flex items-center gap-1">
          {(["desktop", "mobile"] as const).map((d) => (
            <button key={d} type="button" onClick={() => setDevice(d)} className={`px-3 py-1.5 font-mono text-[12px] uppercase transition-colors ${device === d ? "bg-purple text-purple-ink" : "text-muted hover:text-ink"}`}>{d}</button>
          ))}
          <a href={src} target="_blank" rel="noopener noreferrer" className="grid size-8 place-items-center text-muted hover:text-ink" aria-label="Open preview in a new tab"><ArrowSquareOutIcon size={16} /></a>
          <button type="button" onClick={onClose} className="grid size-8 place-items-center text-muted hover:text-ink" aria-label="Close preview"><XIcon size={16} /></button>
        </div>
      </div>
      <div className="flex min-h-0 flex-1 items-start justify-center overflow-hidden bg-paper-2 p-3">
        <motion.div layout transition={{ duration: 0.5, ease }} className={`h-full overflow-hidden bg-paper shadow-[0_30px_80px_-30px_rgba(0,0,0,0.7)] ${device === "mobile" ? "w-[390px] max-w-full" : "w-full"}`}>
          <iframe key={`${src}-${device}`} src={src} title="Site preview" className="size-full" />
        </motion.div>
      </div>
    </motion.aside>
  );
}

/* ---------- collection list (works, posts) ---------- */
function Collection({ section, items, onChange, onOpen, content }: { section: Section; items: any[]; onChange: (v: any[]) => void; onOpen: (i: number) => void; content: SiteContent }) {
  const col = section.collection!;
  const [confirm, setConfirm] = useState<number | null>(null);
  return (
    <div>
      <Reorder.Group axis="y" values={items} onReorder={onChange} className="grid grid-cols-1 gap-2 [&>*]:min-w-0">
        {items.map((it, i) => {
          const proj = section.id === "projects" ? it : content.projects.find((p) => p.slug === it.coverFrom);
          return (
            <Reorder.Item key={it.slug} value={it} className="group flex cursor-grab items-center gap-4 bg-paper-2 p-3 transition-colors hover:bg-card active:cursor-grabbing" whileDrag={{ scale: 1.02, boxShadow: "0 30px 60px -30px rgba(0,0,0,0.7)" }}>
              <span className="size-16 shrink-0 overflow-hidden">
                {it.cover ? <img src={previewSrc(it.cover)} alt="" className="size-full object-cover" draggable={false} /> : proj ? <Poster title="" palette={proj.palette} shape={proj.shape} size="peek" /> : null}
              </span>
              <button type="button" onClick={() => onOpen(i)} className="min-w-0 flex-1 text-left">
                <span className="block truncate font-display text-[17px] font-medium transition-colors group-hover:text-purple">{col.itemLabel(it)}</span>
                <span className="block truncate font-mono text-[12px] text-muted">{col.itemMeta(it)}</span>
              </button>
              <button type="button" onClick={() => { const c = clone(it); c.slug = `${it.slug}-copy`; c.title = `${col.itemLabel(it)} (copy)`; const n = [...items]; n.splice(i + 1, 0, c); onChange(n); }} className="grid size-9 place-items-center text-muted opacity-0 transition-opacity hover:text-ink group-hover:opacity-100" aria-label="Duplicate"><CopyIcon size={16} /></button>
              {confirm === i ? (
                <span className="flex gap-1">
                  <button type="button" onClick={() => { onChange(items.filter((_, j) => j !== i)); setConfirm(null); }} className="bg-[#c2414b] px-3 py-2 font-mono text-[11px] uppercase text-white">Delete</button>
                  <button type="button" onClick={() => setConfirm(null)} className="px-2 py-2 font-mono text-[11px] uppercase text-muted">Keep</button>
                </span>
              ) : (
                <button type="button" onClick={() => setConfirm(i)} className="grid size-9 place-items-center text-muted opacity-0 transition-opacity hover:text-[#ff8f8f] group-hover:opacity-100" aria-label="Delete"><TrashIcon size={16} /></button>
              )}
              <button type="button" onClick={() => onOpen(i)} className="btn btn-dark hidden min-h-10 px-4 py-2 text-[13px] sm:inline-flex"><BtnInner>Edit</BtnInner></button>
            </Reorder.Item>
          );
        })}
      </Reorder.Group>
      <button type="button" onClick={() => { onChange([...items, col.newItem(content)]); setTimeout(() => onOpen(items.length), 50); }} className="group mt-3 flex w-full items-center justify-center gap-2 border border-dashed border-line py-5 font-mono text-[13px] uppercase text-muted transition-colors hover:border-purple hover:text-purple">
        <PlusIcon size={16} className="transition-transform duration-300 group-hover:rotate-90" /> Add a {col.noun}
      </button>
      <p className="mt-3 text-[13px] text-muted">Drag to change the order they appear on the site.</p>
    </div>
  );
}

/* ---------- setup guide ---------- */
function SetupGuide({ setup }: { setup: Setup | null }) {
  const rows: [string, boolean | undefined, string][] = [
    ["Admin password", setup?.password, "ADMIN_PASSWORD"],
    ["Saving to GitHub", setup?.github, "GITHUB_TOKEN"],
    ["Contact form email", setup?.email, setup?.emailVia === "gmail" ? "Sending through Gmail (fallback)" : "RESEND_API_KEY + CONTACT_TO"],
  ];
  return (
    <div className="grid gap-2">
      {rows.map(([label, ok, keys]) => (
        <div key={label} className="flex items-center gap-4 bg-paper-2 px-5 py-4">
          <span className={`grid size-8 place-items-center rounded-full ${ok ? "bg-purple text-purple-ink" : "bg-card text-muted"}`}>
            {ok ? <CheckCircleIcon size={18} weight="fill" /> : <WarningCircleIcon size={18} />}
          </span>
          <span className="flex-1">
            <span className="block font-display text-[16px]">{label}</span>
            <span className="block font-mono text-[12px] text-muted">{keys}</span>
          </span>
          <span className={`font-mono text-[12px] uppercase ${ok ? "text-purple" : "text-muted"}`}>{ok ? "Connected" : "Not set"}</span>
        </div>
      ))}
    </div>
  );
}

/* ---------- the editor ---------- */
type PubState = "idle" | "publishing" | "deploying" | "live" | "error";

function Editor({ onSignOut, setup }: { onSignOut: () => void; setup: Setup | null }) {
  const [base, setBase] = useState<SiteContent | null>(null);
  const [draft, setDraft] = useState<SiteContent | null>(null);
  const [sha, setSha] = useState("");
  const [loadErr, setLoadErr] = useState("");
  const [active, setActive] = useState(sections[0].id);
  const [item, setItem] = useState<number | null>(null);
  const [preview, setPreview] = useState(() => window.innerWidth >= 1440);
  const [nonce, setNonce] = useState(0);
  const [menu, setMenu] = useState(false);
  const [pub, setPub] = useState<PubState>("idle");
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [restore, setRestore] = useState<SiteContent | null>(null);
  const tid = useRef(0);

  const toast = useCallback((tone: Toast["tone"], text: string) => {
    const id = ++tid.current;
    setToasts((t) => [...t, { id, tone, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), tone === "err" ? 9000 : 4500);
  }, []);

  const load = useCallback(async () => {
    setLoadErr("");
    const r = await api.load();
    if (!r.ok) {
      if (r.status === 401) return onSignOut();
      setLoadErr(r.error);
      return;
    }
    setBase(r.content);
    setSha(r.sha);
    // unpublished changes from an earlier visit?
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      const parsed = saved ? (JSON.parse(saved) as SiteContent) : null;
      if (parsed && !same(parsed, r.content)) setRestore(parsed);
    } catch { /* ignore */ }
    setDraft(clone(r.content));
  }, [onSignOut]);
  useEffect(() => { void load(); }, [load]);

  // keep the draft in this browser so the preview can read it and nothing is lost on refresh
  useEffect(() => {
    if (!draft) return;
    const t = setTimeout(() => {
      try { localStorage.setItem(DRAFT_KEY, JSON.stringify(draft)); } catch { /* storage full */ }
      setNonce((n) => n + 1);
    }, 700);
    return () => clearTimeout(t);
  }, [draft]);

  const changed = useMemo(() => {
    if (!base || !draft) return [] as string[];
    return sections.filter((s) => !same(getIn(base, s.path), getIn(draft, s.path)) && (s.path.length || s.fields.some((f) => !same(getIn(base, f.key.split(".")), getIn(draft, f.key.split(".")))))).map((s) => s.id);
  }, [base, draft]);
  const dirty = !!base && !!draft && !same(base, draft);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (dirty) { e.preventDefault(); } };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  // the Connections page ("__setup") has no section of its own, so fall back to the first one
  const section = sections.find((s) => s.id === active) ?? sections[0];

  const publish = async () => {
    if (!draft || !dirty) return;
    // simple checks that would break pages
    const slugs = draft.projects.map((p) => p.slug);
    const bad = slugs.find((s, i) => !/^[a-z0-9-]+$/.test(s) || slugs.indexOf(s) !== i);
    if (bad !== undefined) return toast("err", `Work web address “${bad}” must be unique and use only lowercase letters, numbers and dashes.`);
    const pslugs = draft.posts.map((p) => p.slug);
    const badp = pslugs.find((s, i) => !/^[a-z0-9-]+$/.test(s) || pslugs.indexOf(s) !== i);
    if (badp !== undefined) return toast("err", `Post web address “${badp}” must be unique and use only lowercase letters, numbers and dashes.`);

    setPub("publishing");
    const stamped = { ...draft, meta: { updatedAt: new Date().toISOString() } } as SiteContent & { meta: { updatedAt: string } };
    const names = changed.map((id) => sections.find((s) => s.id === id)!.title);
    const summary = names.length ? `Update ${names.slice(0, 3).join(", ")}${names.length > 3 ? ` and ${names.length - 3} more` : ""}` : "Update site content";
    const r = await api.publish(stamped, sha, summary);
    if (!r.ok) {
      setPub("error");
      if (r.status === 401) { toast("err", "Your session ended. Sign in again; your changes are kept in this browser."); return onSignOut(); }
      toast("err", r.error);
      return;
    }
    setSha(r.sha);
    setBase(clone(stamped));
    setDraft(clone(stamped));
    setPub("deploying");
    toast("info", "Saved. Your site is rebuilding, usually about a minute.");
    // wait for the new version to be live
    const want = stamped.meta.updatedAt;
    const started = Date.now();
    const poll = async () => {
      const l = await api.live();
      if (l.ok && l.updatedAt === want) {
        setPub("live");
        toast("ok", "Your changes are live.");
        setTimeout(() => setPub("idle"), 6000);
        return;
      }
      if (Date.now() - started > 4 * 60_000) {
        setPub("idle");
        toast("info", "Saved to GitHub. The site is taking longer than usual to rebuild; check again in a few minutes.");
        return;
      }
      setTimeout(poll, 5000);
    };
    setTimeout(poll, 8000);
  };

  const discard = () => {
    if (!base) return;
    setDraft(clone(base));
    setItem(null);
    toast("info", "Changes discarded.");
  };

  if (loadErr) {
    return (
      <div className="grid min-h-[100dvh] place-items-center px-6 text-center">
        <div className="max-w-[480px]">
          <WarningCircleIcon size={40} className="mx-auto text-purple" />
          <h1 className="dot mt-6 text-[40px]">Can’t load</h1>
          <p className="mt-3 text-muted">{loadErr}</p>
          {setup && !setup.github && <p className="mt-3 text-[14px] text-muted">The GitHub key (GITHUB_TOKEN) isn’t set in Vercel yet.</p>}
          <button type="button" onClick={load} className="btn btn-accent mt-8"><BtnInner>Try again</BtnInner></button>
        </div>
      </div>
    );
  }
  if (!draft || !base) {
    return (
      <div className="grid min-h-[100dvh] place-items-center">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.4, ease: "linear" }}><BascoIcon className="h-12 w-auto" /></motion.div>
      </div>
    );
  }

  const sectionValue = getIn(draft, section.path);
  const setSection = (v: any) => setDraft((d) => setIn(d!, section.path, v));
  const routeFor = section.collection && item !== null && sectionValue?.[item] ? section.collection.route?.(sectionValue[item]) ?? section.route : section.route;

  const pubLabel = { idle: dirty ? "Publish" : "Published", publishing: "Saving…", deploying: "Going live…", live: "Live", error: "Publish" }[pub];

  const nav = (
    <nav aria-label="Sections" className="grid gap-7">
      {groups.map((g) => (
        <div key={g}>
          <p className="mb-2 px-3 font-mono text-[11px] uppercase tracking-[0.08em] text-muted">{g}</p>
          {sections.filter((s) => s.group === g).map((s) => {
            const on = s.id === active;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => { setActive(s.id); setItem(null); setMenu(false); }}
                className={`relative flex w-full items-center justify-between px-3 py-2.5 text-left text-[15px] transition-colors ${on ? "text-purple-ink" : "text-ink hover:text-purple"}`}
              >
                {on && <motion.span layoutId="nav-on" className="absolute inset-0 bg-purple" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
                <span className="relative">{s.title}</span>
                {changed.includes(s.id) && <span className={`relative size-2 rounded-full ${on ? "bg-purple-ink" : "bg-purple"}`} title="Unpublished changes" />}
              </button>
            );
          })}
        </div>
      ))}
      <div>
        <p className="mb-2 px-3 font-mono text-[11px] uppercase tracking-[0.08em] text-muted">Help</p>
        <button type="button" onClick={() => { setActive("__setup"); setItem(null); setMenu(false); }} className={`relative w-full px-3 py-2.5 text-left text-[15px] ${active === "__setup" ? "text-purple-ink" : "hover:text-purple"}`}>
          {active === "__setup" && <motion.span layoutId="nav-on" className="absolute inset-0 bg-purple" />}
          <span className="relative">Connections</span>
        </button>
      </div>
    </nav>
  );

  return (
    <div className="flex min-h-[100dvh]">
      {/* sidebar */}
      <aside className="sticky top-0 hidden h-[100dvh] w-[260px] shrink-0 flex-col border-r border-line lg:flex">
        <div className="flex h-[72px] items-center gap-3 border-b border-line px-5">
          <BascoLogo className="h-6 w-auto" />
        </div>
        <div className="flex-1 overflow-y-auto px-2 py-6 [scrollbar-width:thin]">{nav}</div>
        <div className="border-t border-line p-3">
          <a href="/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-3 py-2 text-[14px] text-muted hover:text-ink"><ArrowSquareOutIcon size={16} /> View live site</a>
          <button type="button" onClick={onSignOut} className="flex w-full items-center gap-2 px-3 py-2 text-[14px] text-muted hover:text-ink"><SignOutIcon size={16} /> Sign out</button>
        </div>
      </aside>

      {/* mobile menu */}
      <AnimatePresence>
        {menu && (
          <motion.div className="fixed inset-0 z-50 bg-paper lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="flex h-[64px] items-center justify-between border-b border-line px-5">
              <BascoLogo className="h-6 w-auto" />
              <button type="button" onClick={() => setMenu(false)} aria-label="Close menu" className="grid size-10 place-items-center"><XIcon size={20} /></button>
            </div>
            <motion.div className="h-[calc(100dvh-64px)] overflow-y-auto px-3 py-6" initial={{ y: 20 }} animate={{ y: 0 }}>{nav}
              <button type="button" onClick={onSignOut} className="mt-6 flex items-center gap-2 px-3 py-2 text-muted"><SignOutIcon size={16} /> Sign out</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* main */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-[64px] items-center gap-2 border-b border-line bg-paper/90 px-4 backdrop-blur-md md:h-[72px] md:px-8">
          <button type="button" onClick={() => setMenu(true)} className="grid size-10 place-items-center lg:hidden" aria-label="Open menu"><ListIcon size={22} /></button>
          <AnimatePresence mode="wait">
            <motion.span key={dirty ? "d" : "c"} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="hidden items-center gap-2 font-mono text-[12px] uppercase tracking-[0.04em] text-muted sm:flex">
              <span className={`size-2 rounded-full ${dirty ? "animate-pulse bg-purple" : "bg-line-strong"}`} />
              {dirty ? `${changed.length || 1} section${changed.length === 1 ? "" : "s"} changed` : "Everything published"}
            </motion.span>
          </AnimatePresence>
          <div className="ml-auto flex items-center gap-2">
            {dirty && (
              <button type="button" onClick={discard} className="flex items-center gap-2 px-3 py-2 text-[14px] text-muted transition-colors hover:text-ink" title="Throw away unpublished changes">
                <ArrowCounterClockwiseIcon size={16} /> <span className="hidden md:inline">Discard</span>
              </button>
            )}
            <button type="button" onClick={() => setPreview((v) => !v)} className={`btn min-h-11 px-4 py-2 text-[14px] ${preview ? "btn-dark" : "bg-paper-2"}`}>
              <BtnInner arrow={false}><EyeIcon size={16} /> <span className="hidden sm:inline">Preview</span></BtnInner>
            </button>
            <button type="button" onClick={publish} disabled={!dirty || pub === "publishing"} className="btn btn-accent relative min-h-11 overflow-hidden px-5 py-2 text-[14px] disabled:opacity-60">
              {pub === "deploying" && <motion.span className="absolute inset-y-0 left-0 bg-purple-ink/20" initial={{ width: "0%" }} animate={{ width: "92%" }} transition={{ duration: 60, ease: "easeOut" }} />}
              <span className="relative flex items-center gap-2">
                {pub === "publishing" || pub === "deploying" ? <CircleNotchIcon size={16} className="animate-spin" /> : pub === "live" ? <CheckCircleIcon size={16} weight="fill" /> : <RocketLaunchIcon size={16} />}
                {pubLabel}
              </span>
            </button>
          </div>
        </header>

        {/* restore banner */}
        <AnimatePresence>
          {restore && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden bg-purple text-purple-ink">
              <div className="flex flex-wrap items-center gap-3 px-4 py-3 md:px-8">
                <p className="flex-1 text-[14px]">You have unpublished changes from your last visit.</p>
                <button type="button" onClick={() => { setDraft(restore); setRestore(null); }} className="bg-purple-ink px-4 py-2 font-mono text-[12px] uppercase text-purple">Restore them</button>
                <button type="button" onClick={() => setRestore(null)} className="px-3 py-2 font-mono text-[12px] uppercase">Start fresh</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <main className="mx-auto w-full max-w-[860px] flex-1 px-4 pb-32 pt-10 md:px-8 md:pt-14">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${active}-${item}`}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.5, ease }}
            >
              {active === "__setup" ? (
                <>
                  <h1 className="h2">Connections</h1>
                  <p className="mt-3 max-w-[60ch] text-muted">What the admin needs in Vercel to save changes and send contact emails.</p>
                  <div className="mt-10"><SetupGuide setup={setup} /></div>
                </>
              ) : section.collection && item !== null && sectionValue?.[item] ? (
                <>
                  <button type="button" onClick={() => setItem(null)} className="group mb-6 flex items-center gap-2 font-mono text-[12px] uppercase text-muted hover:text-purple">
                    <ArrowLeftIcon size={14} className="transition-transform group-hover:-translate-x-1" /> All {section.title.toLowerCase()}
                  </button>
                  <h1 className="h2">{section.collection.itemLabel(sectionValue[item]) || "Untitled"}</h1>
                  <div className="mt-10 grid min-w-0 gap-7 [&>*]:min-w-0">
                    <Fields fields={section.collection.fields} value={sectionValue[item]} onChange={(v) => setSection(sectionValue.map((x: any, j: number) => (j === item ? v : x)))} content={draft} />
                  </div>
                </>
              ) : (
                <>
                  <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-purple">{section.group}</p>
                  <h1 className="h2 mt-2">{section.title}</h1>
                  {section.help && <p className="mt-3 max-w-[60ch] text-muted">{section.help}</p>}
                  <div className="mt-10 grid min-w-0 gap-7 [&>*]:min-w-0">
                    {section.id === "testimonials" && <Received />}
                    {section.collection ? (
                      <Collection section={section} items={sectionValue ?? []} onChange={setSection} onOpen={setItem} content={draft} />
                    ) : (
                      <Fields fields={section.fields} value={sectionValue} onChange={setSection} content={draft} />
                    )}
                  </div>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <AnimatePresence>{preview && <Preview route={routeFor} anchor={item === null ? section.anchor : undefined} nonce={nonce} onClose={() => setPreview(false)} />}</AnimatePresence>
      <Toasts items={toasts} onClose={(id) => setToasts((t) => t.filter((x) => x.id !== id))} />
    </div>
  );
}

/* ---------- app ---------- */
export default function Admin() {
  const [state, setState] = useState<"checking" | "out" | "in">("checking");
  const [setup, setSetup] = useState<Setup | null>(null);
  const check = useCallback(async () => {
    const r = await api.session();
    if (r.ok) { setSetup(r.setup); setState(r.authed ? "in" : "out"); }
    else setState("out");
  }, []);
  useEffect(() => {
    document.title = "Admin";
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex";
    document.head.appendChild(meta);
    void check();
  }, [check]);
  const signOut = useCallback(async () => { await api.logout(); setState("out"); }, []);

  return (
    <Shell>
      <AnimatePresence mode="wait">
        {state === "checking" ? (
          <motion.div key="c" className="grid min-h-[100dvh] place-items-center" exit={{ opacity: 0 }}>
            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.4, ease: "linear" }}><BascoIcon className="h-12 w-auto" /></motion.div>
          </motion.div>
        ) : state === "out" ? (
          <motion.div key="o" exit={{ opacity: 0 }}><Login setup={setup} onIn={() => setState("in")} /></motion.div>
        ) : (
          <motion.div key="i" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><Editor onSignOut={signOut} setup={setup} /></motion.div>
        )}
      </AnimatePresence>
    </Shell>
  );
}

function Shell({ children }: { children: ReactNode }) {
  return <div className="min-h-[100dvh] bg-paper text-ink">{children}</div>;
}
