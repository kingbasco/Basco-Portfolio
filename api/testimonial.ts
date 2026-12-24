import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { clientIp, isAuthed, json, limited, pingDeployHook, readFile, sameOrigin, writeFile } from "./_lib.js";
import { sendMail } from "./_mail.js";

/**
 * Testimonials people send through the private link. They live in their own file, so one arriving
 * never clashes with edits being made in the admin.
 */
const PATH = "content/testimonials.json";
type Item = { id: string; name: string; role: string; quote: string; photo?: string; date: string; hidden?: boolean };
type Store = { keyHash: string; items: Item[] };

const line = (v: unknown, n: number) => String(v ?? "").replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e]+/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
const sha = (s: string) => createHash("sha256").update(s).digest("hex");
const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

async function read() {
  const f = await readFile(PATH);
  if (!f) throw new Error("content/testimonials.json is missing from the repo.");
  return { store: JSON.parse(f.text) as Store, sha: f.sha };
}
const save = (store: Store, message: string, at: string) => writeFile(PATH, Buffer.from(JSON.stringify(store, null, 2) + "\n").toString("base64"), message, at);

/** For the admin: everything received, hidden ones included. */
export async function GET(req: Request) {
  if (!isAuthed(req)) return json({ error: "Please sign in." }, 401);
  try {
    const r = await read();
    return json({ items: r.store.items, open: !!r.store.keyHash, sha: r.sha });
  } catch (e) {
    return json({ error: (e as Error).message }, 502);
  }
}

/** For the admin: edit, hide or delete received testimonials, or replace the private link. */
export async function PUT(req: Request) {
  if (!sameOrigin(req)) return json({ error: "Not allowed." }, 403);
  if (!isAuthed(req)) return json({ error: "Your session ended. Please sign in again." }, 401);
  const b = (await req.json().catch(() => null)) as { items?: Item[]; sha?: string; key?: string } | null;
  try {
    const now = await read();
    if (b?.key !== undefined) {
      const key = line(b.key, 80);
      if (key && !/^[a-z0-9]{16,}$/.test(key)) return json({ error: "That link code isn’t valid." }, 400);
      now.store.keyHash = key ? sha(key) : "";
    }
    if (b?.items) {
      if (b.sha !== now.sha) return json({ error: "A new testimonial just arrived. Reload this page, then make your change again.", conflict: true }, 409);
      const known = new Map(now.store.items.map((x) => [x.id, x]));
      now.store.items = b.items.filter((x) => known.has(x.id)).map((x) => ({
        ...known.get(x.id)!, name: line(x.name, 80), role: line(x.role, 120), quote: line(x.quote, 700), hidden: x.hidden ? true : undefined,
      }));
    }
    const w = await save(now.store, "Update testimonials (via admin)", now.sha);
    if ("conflict" in w) return json({ error: "A new testimonial just arrived. Reload this page, then make your change again.", conflict: true }, 409);
    await pingDeployHook();
    return json({ ok: true, sha: w.sha });
  } catch (e) {
    return json({ error: (e as Error).message }, 502);
  }
}

/** From the public form. Works only with the private link, then goes straight onto the site. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "Not allowed." }, 403);
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  if (line(b.website, 200) || Date.now() - Number(b.shownAt || 0) < 3000) return json({ ok: true }); // bots

  if (limited(`testimonial:${clientIp(req)}`, 5, 60 * 60_000)) return json({ error: "That’s a lot of tries. Please wait an hour and send it again." }, 429);
  const name = line(b.name, 80);
  const role = [line(b.role, 70), line(b.company, 70)].filter(Boolean).join(", ");
  const quote = line(b.quote, 700);
  if (name.length < 2) return json({ error: "Please add your name." }, 400);
  if (quote.length < 20) return json({ error: "Please write a little more, at least a sentence." }, 400);
  if (/https?:\/\/|www\./i.test(quote + name + role)) return json({ error: "Please leave out web links." }, 400);
  if (b.consent !== true) return json({ error: "Please tick the box so I can show it on my website." }, 400);

  let photo: Buffer | null = null;
  if (b.photo) {
    photo = Buffer.from(String(b.photo), "base64");
    const webp = photo.subarray(0, 4).toString("latin1") === "RIFF" && photo.subarray(8, 12).toString("latin1") === "WEBP";
    const jpg = photo[0] === 0xff && photo[1] === 0xd8;
    if (photo.length > 250_000 || !(webp || jpg)) return json({ error: "That photo couldn’t be used. Try another one, or send without a photo." }, 400);
  }

  try {
    let r = await read();
    if (!r.store.keyHash || !same(sha(String(b.key ?? "")), r.store.keyHash)) return json({ error: "This link isn’t active any more. Please ask me for a new one." }, 403);
    const day = new Date().toISOString().slice(0, 10);
    if (r.store.items.filter((x) => x.date === day).length >= 25) return json({ error: "I’ve had a lot of these today. Please try again tomorrow." }, 429);
    if (r.store.items.some((x) => x.quote === quote && x.name === name)) return json({ ok: true }); // pressed twice

    const id = randomBytes(5).toString("hex");
    let path: string | undefined;
    if (photo) {
      path = `uploads/people/${id}.${photo[0] === 0xff ? "jpg" : "webp"}`;
      await writeFile(`public/${path}`, photo.toString("base64"), "Add testimonial photo");
    }
    const item: Item = { id, name, role, quote, ...(path ? { photo: path } : {}), date: day };
    for (let i = 0; ; i++) {
      r.store.items.unshift(item);
      const w = await save(r.store, `New testimonial from ${name}`, r.sha);
      if (!("conflict" in w)) break;
      if (i === 3) throw new Error("kept conflicting");
      r = await read(); // someone else's arrived at the same moment
    }
    await pingDeployHook();
    await sendMail({
      subject: `New testimonial from ${name}`,
      text: `${name}${role ? ` (${role})` : ""} sent a testimonial:\n\n"${quote}"\n\nIt will be on your site in about two minutes. To edit or hide it: https://www.cyriladesegha.com/admin, then Testimonials.`,
      html: `<div style="font-family:Manrope,Segoe UI,Arial,sans-serif;max-width:560px;margin:auto;padding:32px 24px;color:#26193e"><h1 style="font-size:26px;margin:0 0 16px">New testimonial</h1><p style="margin:0 0 20px"><strong>${esc(name)}</strong>${role ? `, ${esc(role)}` : ""}</p><blockquote style="margin:0 0 24px;padding:18px 20px;background:#f6f2fe;border-left:3px solid #6d28d9;line-height:1.6">${esc(quote)}</blockquote><p style="margin:0 0 24px;color:#6b5e82">It will be on your site in about two minutes.</p><a href="https://www.cyriladesegha.com/admin" style="display:inline-block;background:#6d28d9;color:#fff;padding:13px 22px;text-decoration:none;font-weight:600">Edit or hide it</a></div>`,
    });
    return json({ ok: true });
  } catch (e) {
    console.error("testimonial failed", (e as Error).message);
    return json({ error: "That didn’t go through. Please try again in a minute." }, 502);
  }
}
