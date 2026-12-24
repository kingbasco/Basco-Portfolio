import { CheckIcon, CopyIcon, EyeIcon, EyeSlashIcon, TrashIcon } from "@phosphor-icons/react";
import { useCallback, useEffect, useState } from "react";
import { api, type ReceivedItem } from "./api";
import { inputCls } from "./fields";

/** Testimonials people sent through the private link. Changes here save on their own, without Publish. */
export function Received() {
  const [items, setItems] = useState<ReceivedItem[] | null>(null);
  const [saved, setSaved] = useState<ReceivedItem[]>([]);
  const [sha, setSha] = useState("");
  const [open, setOpen] = useState(true);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [link, setLink] = useState("");
  const [copied, setCopied] = useState(false);
  const [sure, setSure] = useState("");

  const load = useCallback(async () => {
    const r = await api.received();
    if (!r.ok) return setNote(r.error);
    setItems(r.items); setSaved(r.items); setSha(r.sha); setOpen(r.open);
  }, []);
  useEffect(() => { void load(); }, [load]);

  const store = async (next: ReceivedItem[], msg: string) => {
    setBusy(true); setNote("");
    const r = await api.saveReceived({ items: next, sha });
    setBusy(false);
    if (!r.ok) return setNote(r.error);
    setItems(next); setSaved(next); setSha(r.sha); setNote(`${msg} The site updates in about two minutes.`);
  };
  const newLink = async (on: boolean) => {
    const abc = "abcdefghjkmnpqrstuvwxyz23456789";
    const key = on ? [...crypto.getRandomValues(new Uint8Array(18))].map((n) => abc[n % abc.length]).join("") : "";
    setBusy(true); setNote(""); setSure("");
    const r = await api.saveReceived({ key });
    setBusy(false);
    if (!r.ok) return setNote(r.error);
    setSha(r.sha); setOpen(on); setCopied(false);
    setLink(on ? `https://www.cyriladesegha.com/testimonial/${key}` : "");
    setNote(on ? "New link made. Copy it now: it isn’t shown again. The old link stops working in about two minutes." : "The link is off. Nobody can send a testimonial until you make a new one.");
  };
  const patch = (id: string, p: Partial<ReceivedItem>) => setItems((l) => l!.map((x) => (x.id === id ? { ...x, ...p } : x)));
  const small = "inline-flex min-h-10 items-center gap-2 px-3 text-[14px] text-muted transition-colors hover:text-purple disabled:opacity-50";
  const dirty = !!items && JSON.stringify(items) !== JSON.stringify(saved);

  return (
    <div className="grid gap-5 bg-paper-2 p-5 md:p-6">
      <div>
        <h2 className="font-display text-xl font-medium">Sent by people</h2>
        <p className="mt-1 text-[14px] text-muted">These arrive through your private link and go straight onto the site. Changes here save on their own; you don’t need Publish.</p>
      </div>
      {note && <p role="status" className="bg-card px-4 py-3 text-[14px]">{note}</p>}
      {link && (
        <div className="flex flex-wrap items-center gap-2 bg-card p-3">
          <code className="min-w-0 flex-1 break-all text-[13px]">{link}</code>
          <button type="button" className={small} onClick={() => void navigator.clipboard.writeText(link).then(() => setCopied(true))}>{copied ? <CheckIcon size={16} /> : <CopyIcon size={16} />}{copied ? "Copied" : "Copy"}</button>
        </div>
      )}
      {items === null ? <p className="text-[14px] text-muted">{note ? "" : "Loading…"}</p> : items.length === 0 ? <p className="text-[14px] text-muted">Nothing yet. Send your link to someone you’ve worked with.</p> : (
        <ul className="grid gap-3">
          {items.map((x) => (
            <li key={x.id} className={`grid gap-3 bg-card p-4 ${x.hidden ? "opacity-60" : ""}`}>
              <textarea aria-label={`Quote from ${x.name}`} value={x.quote} rows={3} onChange={(e) => patch(x.id, { quote: e.target.value })} className={`${inputCls} resize-y leading-relaxed`} />
              <div className="grid gap-3 sm:grid-cols-2">
                <input aria-label="Name" value={x.name} onChange={(e) => patch(x.id, { name: e.target.value })} className={inputCls} />
                <input aria-label="Role and company" value={x.role} onChange={(e) => patch(x.id, { role: e.target.value })} className={inputCls} />
              </div>
              <div className="flex flex-wrap items-center">
                <span className="mr-auto font-mono text-[12px] text-muted">{x.date}{x.hidden ? " · hidden" : ""}</span>
                <button type="button" disabled={busy} className={small} onClick={() => void store(items.map((y) => (y.id === x.id ? { ...y, hidden: !y.hidden } : y)), x.hidden ? "Showing it again." : "Hidden.")}>{x.hidden ? <EyeIcon size={16} /> : <EyeSlashIcon size={16} />}{x.hidden ? "Show" : "Hide"}</button>
                <button type="button" disabled={busy} className={small} onClick={() => { if (sure === x.id) { setSure(""); void store(items.filter((y) => y.id !== x.id), "Deleted."); } else setSure(x.id); }}><TrashIcon size={16} />{sure === x.id ? "Delete for good?" : "Delete"}</button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap items-center gap-2 border-t border-line pt-4">
        {dirty && <button type="button" disabled={busy} onClick={() => void store(items!, "Saved.")} className="btn btn-accent min-h-11 px-5 py-2 text-[14px]">Save changes</button>}
        <button type="button" disabled={busy} className={small} onClick={() => (open && sure !== "link" ? setSure("link") : void newLink(true))}>{sure === "link" ? "Replace the current link?" : "Make a new link"}</button>
        {open && <button type="button" disabled={busy} className={small} onClick={() => void newLink(false)}>Turn the link off</button>}
      </div>
    </div>
  );
}
