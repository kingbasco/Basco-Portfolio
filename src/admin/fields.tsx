/* Form controls for the admin, styled like the site. */
import {
  ArrowDownIcon,
  ArrowUpIcon,
  CaretDownIcon,
  CopyIcon,
  DotsSixVerticalIcon,
  FileArrowUpIcon,
  ImageSquareIcon,
  LinkSimpleIcon,
  PlusIcon,
  SpinnerGapIcon,
  TrashIcon,
  XIcon,
} from "@phosphor-icons/react";
import { AnimatePresence, motion, Reorder, useDragControls } from "motion/react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { toolCatalog, toolNames } from "../catalog";
import { REPO } from "../content";
import type { SiteContent, ToolItem } from "../types";
import { api, prepareFile } from "./api";
import type { Field, Opt } from "./schema";

const ease = [0.16, 1, 0.3, 1] as const;

/* ---------- path helpers: keys may be dotted ("nav.cta"); "" means the same object ---------- */
export const split = (k: string) => (k ? k.split(".") : []);
export function getIn(o: any, path: string[]): any {
  return path.reduce((v, k) => (v == null ? v : v[k]), o);
}
export function setIn<T>(o: T, path: string[], value: unknown): T {
  if (!path.length) return value as T;
  const [k, ...rest] = path;
  const src: any = o ?? (/^\d+$/.test(k) ? [] : {});
  const copy: any = Array.isArray(src) ? [...src] : { ...src };
  copy[k] = setIn(src[k], rest, value);
  return copy;
}

/** Shows a stored path ("uploads/…") before the site has rebuilt by reading it from GitHub. */
export function previewSrc(p?: string) {
  if (!p) return "";
  if (/^(https?:|data:|blob:)/.test(p)) return p;
  const clean = p.replace(/^\/+/, "");
  if (clean.startsWith("uploads/")) return `https://raw.githubusercontent.com/${REPO}/main/public/${clean}`;
  return `/${clean}`;
}

/* ---------- shared shells ---------- */
export const inputCls =
  "w-full bg-paper-2 px-4 py-3.5 font-mono text-[15px] text-ink transition-[box-shadow,background-color] duration-300 placeholder:text-muted/60 hover:bg-card focus:bg-card focus:shadow-[inset_0_-2px_0_var(--purple)] focus:outline-none";

function Label({ htmlFor, label, help }: { htmlFor?: string; label: string; help?: string }) {
  return (
    <div className="mb-2">
      <label htmlFor={htmlFor} className="font-display text-[15px] font-medium">{label}</label>
      {help && <p className="mt-0.5 text-[13px] leading-snug text-muted">{help}</p>}
    </div>
  );
}

const iconBtn =
  "grid size-9 shrink-0 place-items-center text-muted transition-colors hover:bg-card hover:text-ink disabled:pointer-events-none disabled:opacity-30";

/* ---------- text-ish inputs ---------- */
function AutoTextarea({ value, onChange, rows = 3, id, placeholder }: { value: string; onChange: (v: string) => void; rows?: number; id?: string; placeholder?: string }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight + 2}px`;
  }, [value]);
  return <textarea ref={ref} id={id} rows={rows} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={`${inputCls} resize-none leading-relaxed`} />;
}

function ColorInput({ value, onChange, id }: { value: string; onChange: (v: string) => void; id: string }) {
  return (
    <div className="flex items-stretch gap-2">
      <label className="relative size-[50px] shrink-0 cursor-pointer overflow-hidden" style={{ background: value || "#000" }}>
        <input type="color" value={/^#[0-9a-f]{6}$/i.test(value) ? value : "#000000"} onChange={(e) => onChange(e.target.value)} className="absolute inset-0 cursor-pointer opacity-0" aria-label="Pick colour" />
      </label>
      <input id={id} value={value ?? ""} onChange={(e) => onChange(e.target.value)} className={inputCls} placeholder="#8b5cf6" />
    </div>
  );
}

function Toggle({ value, onChange, id }: { value: boolean; onChange: (v: boolean) => void; id: string }) {
  return (
    <button id={id} type="button" role="switch" aria-checked={!!value} onClick={() => onChange(!value)} className={`relative inline-flex h-8 w-14 items-center p-1 transition-colors duration-300 ${value ? "bg-purple" : "bg-card"}`}>
      <motion.span layout transition={{ type: "spring", stiffness: 500, damping: 32 }} className={`block size-6 ${value ? "ml-auto bg-purple-ink" : "bg-muted"}`} />
    </button>
  );
}

function resolveOpts(o: Opt | undefined, c: SiteContent) {
  return !o ? [] : typeof o === "function" ? o(c) : o;
}

/* ---------- uploads ---------- */
function useUpload(onDone: (path: string) => void) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const run = async (file?: File | null) => {
    if (!file) return;
    setErr("");
    setBusy(true);
    try {
      const f = await prepareFile(file);
      if (f.size > 3_300_000) throw new Error("That file is over 3 MB, even after shrinking. Use a smaller file or paste a link.");
      const r = await api.upload(f.name, f.base64);
      if (!r.ok) throw new Error(r.error);
      onDone(r.path);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return { busy, err, run };
}

function DropZone({ accept, onFile, busy, children }: { accept?: string; onFile: (f: File) => void; busy: boolean; children: ReactNode }) {
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); const f = e.dataTransfer.files?.[0]; if (f) onFile(f); }}
      className={`relative transition-colors duration-300 ${over ? "bg-purple/15 shadow-[inset_0_0_0_1px_var(--purple)]" : ""}`}
    >
      <input ref={input} type="file" accept={accept} className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile(f); e.target.value = ""; }} />
      <div onClick={() => !busy && input.current?.click()} className="cursor-pointer">{children}</div>
      <AnimatePresence>
        {busy && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 grid place-items-center bg-paper/70 backdrop-blur-sm">
            <span className="inline-flex items-center gap-2 font-mono text-[13px] uppercase text-purple"><SpinnerGapIcon size={18} className="animate-spin" /> Uploading</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ImageField({ value, onChange, accept = "image/*" }: { value?: string; onChange: (v: string) => void; accept?: string }) {
  const up = useUpload(onChange);
  const src = previewSrc(value);
  return (
    <div>
      <DropZone accept={accept} onFile={up.run} busy={up.busy}>
        <div className="flex items-center gap-4 bg-paper-2 p-3 transition-colors hover:bg-card">
          <span className="grid size-20 shrink-0 place-items-center overflow-hidden bg-card [background-image:conic-gradient(var(--line)_25%,transparent_0_50%,var(--line)_0_75%,transparent_0)] [background-size:12px_12px]">
            {src ? <img src={src} alt="" className="size-full object-contain" /> : <ImageSquareIcon size={26} className="text-muted" />}
          </span>
          <span className="min-w-0">
            <span className="block font-display text-[15px]">{value ? "Replace image" : "Upload image"}</span>
            <span className="block truncate font-mono text-[12px] text-muted">{value || "Click or drop a file. Big photos are shrunk automatically."}</span>
          </span>
        </div>
      </DropZone>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <input value={value ?? ""} onChange={(e) => onChange(e.target.value)} placeholder="…or paste an image link" className={`${inputCls} !py-2 text-[13px]`} />
        {value && <button type="button" onClick={() => onChange("")} className={iconBtn} aria-label="Remove image"><XIcon size={16} /></button>}
      </div>
      {up.err && <p className="mt-2 text-[13px] text-[#ff8f8f]">{up.err}</p>}
    </div>
  );
}

function FileField({ value, onChange, accept, media }: { value?: string; onChange: (v: string) => void; accept?: string; media?: boolean }) {
  const up = useUpload(onChange);
  return (
    <div>
      <div className="flex flex-wrap items-stretch gap-2">
        <span className="relative min-w-0 flex-1">
          <LinkSimpleIcon size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
          <input value={value ?? ""} onChange={(e) => onChange(e.target.value)} placeholder={media ? "https://youtube.com/… or reels/clip.mp4" : "File link"} className={`${inputCls} pl-10`} />
        </span>
        <DropZone accept={accept} onFile={up.run} busy={up.busy}>
          <span className="btn btn-dark h-full min-h-[50px] px-5"><FileArrowUpIcon size={18} className="relative" /><span className="relative">Upload</span></span>
        </DropZone>
        {value && (
          <a href={previewSrc(value)} target="_blank" rel="noopener noreferrer" className="grid min-h-[50px] place-items-center bg-paper-2 px-4 font-mono text-[13px] uppercase transition-colors hover:bg-card hover:text-purple">Open</a>
        )}
      </div>
      {up.err && <p className="mt-2 text-[13px] text-[#ff8f8f]">{up.err}</p>}
    </div>
  );
}

/* ---------- lists of strings ---------- */
function StringList({ value, onChange, multiline, options, placeholder }: { value: string[]; onChange: (v: string[]) => void; multiline?: boolean; options?: string[]; placeholder?: string }) {
  const items = value ?? [];
  const [draft, setDraft] = useState("");
  const keys = useStableKeys(items.length);
  if (options && options.length) {
    // pick from a fixed set (e.g. linked works)
    return (
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = items.includes(o);
          return (
            <button
              key={o}
              type="button"
              onClick={() => onChange(on ? items.filter((x) => x !== o) : [...items, o])}
              className={`px-3 py-2 font-mono text-[13px] transition-colors duration-300 ${on ? "bg-purple text-purple-ink" : "bg-paper-2 text-muted hover:bg-card hover:text-ink"}`}
            >
              {on ? "✓ " : "+ "}{o}
            </button>
          );
        })}
      </div>
    );
  }
  if (!multiline) {
    // chips with inline editing
    const add = () => { const v = draft.trim(); if (v) { onChange([...items, v]); setDraft(""); } };
    return (
      <div className="bg-paper-2 p-2">
        <Reorder.Group axis="y" values={keys.list} onReorder={(order) => { onChange(order.map((k) => items[keys.list.indexOf(k)])); keys.reorder(order); }} className="grid grid-cols-1 gap-1 [&>*]:min-w-0">
          <AnimatePresence initial={false}>
            {items.map((t, i) => (
              <Reorder.Item key={keys.list[i]} value={keys.list[i]} className="group flex items-center gap-1 bg-paper" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
                <DotsSixVerticalIcon size={18} className="ml-1 shrink-0 cursor-grab text-muted active:cursor-grabbing" />
                <input value={t} onChange={(e) => onChange(items.map((x, j) => (j === i ? e.target.value : x)))} className="min-w-0 flex-1 bg-transparent px-2 py-2.5 font-mono text-[14px] focus:outline-none" />
                <button type="button" onClick={() => { onChange(items.filter((_, j) => j !== i)); keys.remove(i); }} className={`${iconBtn} opacity-60 group-hover:opacity-100`} aria-label={`Remove ${t}`}><XIcon size={14} /></button>
              </Reorder.Item>
            ))}
          </AnimatePresence>
        </Reorder.Group>
        <div className="mt-1 flex gap-1">
          <input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }} placeholder={placeholder || "Add and press Enter"} className="min-w-0 flex-1 bg-transparent px-3 py-2.5 font-mono text-[14px] placeholder:text-muted/60 focus:outline-none" />
          <button type="button" onClick={add} className="grid size-10 place-items-center bg-purple text-purple-ink transition-transform active:scale-95" aria-label="Add"><PlusIcon size={16} weight="bold" /></button>
        </div>
      </div>
    );
  }
  // paragraphs
  return (
    <div className="grid gap-2">
      <AnimatePresence initial={false}>
        {items.map((t, i) => (
          <motion.div key={keys.list[i]} className="group flex gap-2" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }}>
            <div className="min-w-0 flex-1"><AutoTextarea value={t} rows={2} onChange={(v) => onChange(items.map((x, j) => (j === i ? v : x)))} /></div>
            <div className="flex flex-col">
              <button type="button" disabled={i === 0} onClick={() => { const n = [...items]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; onChange(n); keys.swap(i - 1, i); }} className={iconBtn} aria-label="Move up"><ArrowUpIcon size={14} /></button>
              <button type="button" disabled={i === items.length - 1} onClick={() => { const n = [...items]; [n[i + 1], n[i]] = [n[i], n[i + 1]]; onChange(n); keys.swap(i, i + 1); }} className={iconBtn} aria-label="Move down"><ArrowDownIcon size={14} /></button>
              <button type="button" onClick={() => { onChange(items.filter((_, j) => j !== i)); keys.remove(i); }} className={iconBtn} aria-label="Remove"><TrashIcon size={14} /></button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
      <button type="button" onClick={() => { onChange([...items, ""]); keys.add(); }} className="flex items-center justify-center gap-2 border border-dashed border-line py-3 font-mono text-[13px] uppercase text-muted transition-colors hover:border-purple hover:text-purple">
        <PlusIcon size={14} /> Add paragraph
      </button>
    </div>
  );
}

/** Stable React keys for list items that can be added, removed and reordered. */
function useStableKeys(n: number) {
  const seq = useRef(0);
  const [list, setList] = useState<number[]>(() => Array.from({ length: n }, () => seq.current++));
  let cur = list;
  if (cur.length < n) cur = [...cur, ...Array.from({ length: n - cur.length }, () => seq.current++)];
  if (cur.length > n) cur = cur.slice(0, n);
  if (cur !== list) queueMicrotask(() => setList(cur));
  return {
    list: cur,
    add: () => setList((l) => [...l, seq.current++]),
    remove: (i: number) => setList((l) => l.filter((_, j) => j !== i)),
    swap: (a: number, b: number) => setList((l) => { const c = [...l]; [c[a], c[b]] = [c[b], c[a]]; return c; }),
    reorder: (order: number[]) => setList(order),
    insert: (i: number) => setList((l) => { const c = [...l]; c.splice(i, 0, seq.current++); return c; }),
  };
}

/* ---------- toolkit picker ---------- */
function ToolsField({ value, onChange }: { value: ToolItem[]; onChange: (v: ToolItem[]) => void }) {
  const items = value ?? [];
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const keys = useStableKeys(items.length);
  const up = useUpload((path) => {
    const name = window.prompt("Name for this logo?", "My tool");
    if (name) { onChange([...items, { name, image: path }]); keys.add(); }
  });
  const matches = toolNames.filter((n) => n.toLowerCase().includes(q.toLowerCase()) && !items.some((i) => i.name === n));
  return (
    <div className="bg-paper-2 p-3">
      <Reorder.Group axis="x" values={keys.list} onReorder={(order) => { onChange(order.map((k) => items[keys.list.indexOf(k)])); keys.reorder(order); }} className="flex flex-wrap gap-2">
        <AnimatePresence initial={false}>
          {items.map((t, i) => {
            const tool = toolCatalog[t.name];
            return (
              <Reorder.Item key={keys.list[i]} value={keys.list[i]} title={t.name} className="group relative grid size-16 cursor-grab place-items-center bg-paper active:cursor-grabbing" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }}>
                {t.image ? <img src={previewSrc(t.image)} alt="" className="size-9 object-contain" draggable={false} /> : tool ? <svg viewBox={tool.viewBox} className="size-9" dangerouslySetInnerHTML={{ __html: tool.body }} /> : <span className="font-display text-sm">{t.name.slice(0, 2)}</span>}
                <span className="pointer-events-none absolute -bottom-5 whitespace-nowrap font-mono text-[10px] text-muted opacity-0 transition-opacity group-hover:opacity-100">{t.name}</span>
                <button type="button" onClick={() => { onChange(items.filter((_, j) => j !== i)); keys.remove(i); }} className="absolute -right-2 -top-2 grid size-6 scale-0 place-items-center bg-ink text-paper transition-transform group-hover:scale-100" aria-label={`Remove ${t.name}`}><XIcon size={12} /></button>
              </Reorder.Item>
            );
          })}
        </AnimatePresence>
        <button type="button" onClick={() => setOpen((v) => !v)} className={`grid size-16 place-items-center border border-dashed transition-colors ${open ? "border-purple text-purple" : "border-line text-muted hover:border-purple hover:text-purple"}`} aria-expanded={open} aria-label="Add a logo">
          <PlusIcon size={20} />
        </button>
      </Reorder.Group>
      <p className="mt-6 text-[12px] text-muted">Drag to reorder. Keep both sides the same length so your mark stays centred.</p>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.4, ease }} className="overflow-hidden">
            <div className="mt-4 flex flex-wrap gap-2">
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search built-in logos" className={`${inputCls} !w-auto flex-1`} autoFocus />
              <DropZone accept="image/*" onFile={up.run} busy={up.busy}>
                <span className="btn btn-dark min-h-[50px] px-5"><FileArrowUpIcon size={18} className="relative" /><span className="relative">Upload a logo</span></span>
              </DropZone>
            </div>
            {up.err && <p className="mt-2 text-[13px] text-[#ff8f8f]">{up.err}</p>}
            <div className="mt-3 grid max-h-[260px] grid-cols-[repeat(auto-fill,minmax(120px,1fr))] gap-1 overflow-y-auto">
              {matches.map((n) => {
                const tool = toolCatalog[n];
                return (
                  <button key={n} type="button" onClick={() => { onChange([...items, { name: n }]); keys.add(); }} className="flex items-center gap-2 bg-paper px-3 py-2 text-left text-[13px] transition-colors hover:bg-purple hover:text-purple-ink">
                    <svg viewBox={tool.viewBox} className="size-5 shrink-0" dangerouslySetInnerHTML={{ __html: tool.body }} />
                    <span className="truncate">{n}</span>
                  </button>
                );
              })}
              {!matches.length && <p className="col-span-full py-3 text-[13px] text-muted">No built-in logo by that name. Upload one instead.</p>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------- repeatable groups ---------- */
function RepeatItem({ children, label, index, total, open, onToggle, onMove, onDuplicate, onRemove, value }: {
  children: ReactNode; label: string; index: number; total: number; open: boolean; onToggle: () => void;
  onMove: (d: -1 | 1) => void; onDuplicate: () => void; onRemove: () => void; value: number;
}) {
  const drag = useDragControls();
  const [confirm, setConfirm] = useState(false);
  return (
    <Reorder.Item value={value} dragListener={false} dragControls={drag} className="bg-paper-2" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0, transition: { duration: 0.25 } }} layout="position">
      <div className="flex items-center gap-1 pr-2">
        <span onPointerDown={(e) => drag.start(e)} className="grid h-12 w-9 shrink-0 cursor-grab touch-none place-items-center text-muted active:cursor-grabbing" aria-hidden="true"><DotsSixVerticalIcon size={18} /></span>
        <button type="button" onClick={onToggle} aria-expanded={open} className="flex min-w-0 flex-1 items-center gap-3 py-3 text-left">
          <span className="font-mono text-[12px] text-muted">{String(index + 1).padStart(2, "0")}</span>
          <span className="truncate font-display text-[15px] font-medium">{label}</span>
          <CaretDownIcon size={14} className={`ml-auto shrink-0 text-muted transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
        </button>
        <button type="button" disabled={index === 0} onClick={() => onMove(-1)} className={iconBtn} aria-label="Move up"><ArrowUpIcon size={14} /></button>
        <button type="button" disabled={index === total - 1} onClick={() => onMove(1)} className={iconBtn} aria-label="Move down"><ArrowDownIcon size={14} /></button>
        <button type="button" onClick={onDuplicate} className={iconBtn} aria-label="Duplicate"><CopyIcon size={14} /></button>
        {confirm ? (
          <span className="flex items-center gap-1">
            <button type="button" onClick={onRemove} className="bg-[#c2414b] px-2 py-1.5 font-mono text-[11px] uppercase text-white">Delete</button>
            <button type="button" onClick={() => setConfirm(false)} className="px-2 py-1.5 font-mono text-[11px] uppercase text-muted">Keep</button>
          </span>
        ) : (
          <button type="button" onClick={() => setConfirm(true)} className={`${iconBtn} hover:!text-[#ff8f8f]`} aria-label="Delete"><TrashIcon size={14} /></button>
        )}
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease }} className="overflow-hidden">
            <div className="grid min-w-0 gap-5 border-t border-line p-4 md:p-5 [&>*]:min-w-0">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </Reorder.Item>
  );
}

function Repeat({ field, value, onChange, content }: { field: Extract<Field, { type: "repeat" }>; value: any[]; onChange: (v: any[]) => void; content: SiteContent }) {
  const items = value ?? [];
  const keys = useStableKeys(items.length);
  const [open, setOpen] = useState<Set<number>>(() => new Set(field.open ? keys.list : []));
  const toggle = (k: number) => setOpen((s) => { const n = new Set(s); if (n.has(k)) n.delete(k); else n.add(k); return n; });
  // open the item that was just added
  const added = useRef(false);
  useEffect(() => {
    if (added.current) {
      added.current = false;
      const k = keys.list[keys.list.length - 1];
      if (k !== undefined) setOpen((s) => new Set(s).add(k));
    }
  }, [keys.list]);
  return (
    <div className="grid gap-2">
      <Reorder.Group axis="y" values={keys.list} onReorder={(order) => { onChange(order.map((k) => items[keys.list.indexOf(k)])); keys.reorder(order); }} className="grid grid-cols-1 gap-2 [&>*]:min-w-0">
        <AnimatePresence initial={false}>
          {items.map((item, i) => (
            <RepeatItem
              key={keys.list[i]}
              value={keys.list[i]}
              label={field.itemLabel(item, i) || "Untitled"}
              index={i}
              total={items.length}
              open={open.has(keys.list[i])}
              onToggle={() => toggle(keys.list[i])}
              onMove={(d) => { const n = [...items]; [n[i], n[i + d]] = [n[i + d], n[i]]; onChange(n); keys.swap(i, i + d); }}
              onDuplicate={() => { const n = [...items]; n.splice(i + 1, 0, structuredClone(item)); onChange(n); keys.insert(i + 1); }}
              onRemove={() => { onChange(items.filter((_, j) => j !== i)); keys.remove(i); }}
            >
              <Fields fields={field.fields} value={item} onChange={(v) => onChange(items.map((x, j) => (j === i ? v : x)))} content={content} />
            </RepeatItem>
          ))}
        </AnimatePresence>
      </Reorder.Group>
      <button
        type="button"
        onClick={() => { added.current = true; onChange([...items, field.newItem(content)]); keys.add(); }}
        className="group flex items-center justify-center gap-2 border border-dashed border-line py-3.5 font-mono text-[13px] uppercase text-muted transition-colors hover:border-purple hover:text-purple"
      >
        <PlusIcon size={14} className="transition-transform duration-300 group-hover:rotate-90" /> Add
      </button>
    </div>
  );
}

/* ---------- the renderer ---------- */
export function Fields({ fields, value, onChange, content }: { fields: Field[]; value: any; onChange: (v: any) => void; content: SiteContent }) {
  return (
    <>
      {fields.map((f, i) => (
        <FieldView key={`${f.key}-${i}`} field={f} value={getIn(value, split(f.key))} onChange={(v) => onChange(setIn(value, split(f.key), v))} content={content} />
      ))}
    </>
  );
}

function FieldView({ field: f, value, onChange, content }: { field: Field; value: any; onChange: (v: any) => void; content: SiteContent }) {
  const id = useId();
  switch (f.type) {
    case "group": {
      const inner = (
        <div className={`grid min-w-0 gap-5 [&>*]:min-w-0 ${f.columns ? "md:grid-cols-2" : ""}`}>
          <Fields fields={f.fields} value={value ?? {}} onChange={onChange} content={content} />
        </div>
      );
      if (!f.label) return inner;
      return (
        <div className="grid min-w-0 gap-5 border-l border-line pl-4 md:pl-5" role="group" aria-label={f.label}>
          <div>
            <p className="font-mono text-[12px] uppercase tracking-[0.04em] text-purple">{f.label}</p>
            {f.help && <p className="mt-1 text-[13px] text-muted">{f.help}</p>}
          </div>
          {inner}
        </div>
      );
    }
    case "repeat":
      return (
        <div>
          <Label label={f.label} help={f.help} />
          <Repeat field={f} value={value} onChange={onChange} content={content} />
        </div>
      );
    case "list":
      return (
        <div>
          <Label label={f.label} help={f.help} />
          <StringList value={value} onChange={onChange} multiline={f.multiline} options={resolveOpts(f.options, content)} placeholder={f.placeholder} />
        </div>
      );
    case "tools":
      return (
        <div>
          <Label label={f.label} help={f.help} />
          <ToolsField value={value} onChange={onChange} />
        </div>
      );
    case "toggle":
      return (
        <div className="flex items-start justify-between gap-6">
          <Label htmlFor={id} label={f.label} help={f.help} />
          <Toggle id={id} value={!!value} onChange={(v) => onChange(v || undefined)} />
        </div>
      );
    case "image":
      return (
        <div>
          <Label label={f.label} help={f.help} />
          <ImageField value={value} onChange={onChange} accept={f.accept} />
        </div>
      );
    case "file":
    case "media":
      return (
        <div>
          <Label label={f.label} help={f.help} />
          <FileField value={value} onChange={onChange} accept={f.accept ?? (f.type === "media" ? "video/mp4,video/webm" : undefined)} media={f.type === "media"} />
        </div>
      );
    case "select": {
      const opts = resolveOpts(f.options, content);
      return (
        <div>
          <Label htmlFor={id} label={f.label} help={f.help} />
          <div className="relative">
            <select id={id} value={value ?? ""} onChange={(e) => onChange(e.target.value)} className={`${inputCls} appearance-none pr-10`}>
              {!opts.includes(value) && <option value={value ?? ""}>{value || "Choose…"}</option>}
              {opts.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
            <CaretDownIcon size={14} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted" />
          </div>
        </div>
      );
    }
    case "textarea":
      return (
        <div>
          <Label htmlFor={id} label={f.label} help={f.help} />
          <AutoTextarea id={id} value={value ?? ""} onChange={onChange} rows={f.rows} placeholder={f.placeholder} />
        </div>
      );
    case "color":
      return (
        <div>
          <Label htmlFor={id} label={f.label} help={f.help} />
          <ColorInput id={id} value={value ?? ""} onChange={onChange} />
        </div>
      );
    case "number":
      return (
        <div>
          <Label htmlFor={id} label={f.label} help={f.help} />
          <input id={id} type="number" value={value ?? ""} onChange={(e) => onChange(e.target.value === "" ? "" : Number(e.target.value))} className={inputCls} />
        </div>
      );
    default:
      return (
        <div className={"wide" in f && f.wide ? "md:col-span-2" : ""}>
          <Label htmlFor={id} label={f.label} help={f.help} />
          <input id={id} type={f.type === "url" ? "url" : "text"} value={value ?? ""} placeholder={"placeholder" in f ? f.placeholder : undefined} onChange={(e) => onChange(e.target.value)} className={inputCls} />
        </div>
      );
  }
}
