/* Calls from the admin to the /api routes. */
import type { SiteContent } from "../types";

type Ok<T> = { ok: true } & T;
type Err = { ok: false; error: string; status: number; conflict?: boolean };

async function call<T>(url: string, init: RequestInit = {}): Promise<Ok<T> | Err> {
  try {
    const res = await fetch(url, { credentials: "same-origin", ...init, headers: { "Content-Type": "application/json", ...(init.headers ?? {}) } });
    const data = (await res.json().catch(() => ({}))) as T & { error?: string; conflict?: boolean };
    if (!res.ok) return { ok: false, error: data.error || `Something went wrong (${res.status}).`, status: res.status, conflict: data.conflict };
    return { ok: true, ...data };
  } catch {
    return { ok: false, error: "Can’t reach the server. Check your connection.", status: 0 };
  }
}

export type Setup = { password: boolean; github: boolean; email: boolean; emailVia?: "resend" | "gmail" | null };

export type ReceivedItem = { id: string; name: string; role: string; quote: string; photo?: string; date: string; hidden?: boolean };

export const api = {
  session: () => call<{ authed: boolean; setup: Setup }>("/api/session"),
  login: (password: string) => call<object>("/api/login", { method: "POST", body: JSON.stringify({ password }) }),
  logout: () => call<object>("/api/login", { method: "DELETE" }),
  load: () => call<{ content: SiteContent; sha: string }>("/api/content"),
  publish: (content: SiteContent, sha: string, summary: string) =>
    call<{ sha: string; commit: string }>("/api/content", { method: "PUT", body: JSON.stringify({ content, sha, summary }) }),
  upload: (filename: string, data: string) => call<{ path: string }>("/api/upload", { method: "POST", body: JSON.stringify({ filename, data }) }),
  received: () => call<{ items: ReceivedItem[]; open: boolean; sha: string }>("/api/testimonial"),
  saveReceived: (b: { items?: ReceivedItem[]; sha?: string; key?: string }) => call<{ sha: string }>("/api/testimonial", { method: "PUT", body: JSON.stringify(b) }),
  live: () => call<{ updatedAt: string | null }>(`/api/live?t=${Date.now()}`),
};

/** Shrink big photos before upload (keeps them sharp on screen, well under the 3 MB limit). */
export async function prepareFile(file: File): Promise<{ name: string; base64: string; size: number }> {
  const raster = /^image\/(jpeg|png|webp|avif)$/.test(file.type);
  if (raster && (file.size > 900_000 || (await tooWide(file)))) {
    const blob = await toWebp(file, 2000, 0.86);
    const name = file.name.replace(/\.[^.]+$/, "") + ".webp";
    return { name, base64: await b64(blob), size: blob.size };
  }
  return { name: file.name, base64: await b64(file), size: file.size };
}

async function tooWide(file: File) {
  const img = await createImageBitmap(file).catch(() => null);
  const wide = !!img && Math.max(img.width, img.height) > 2200;
  img?.close();
  return wide;
}

async function toWebp(file: File, max: number, q: number): Promise<Blob> {
  const img = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = Math.round(img.width * scale);
  c.height = Math.round(img.height * scale);
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  img.close();
  return new Promise((res) => c.toBlob((b) => res(b ?? file), "image/webp", q));
}

function b64(blob: Blob): Promise<string> {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result).split(",")[1] ?? "");
    r.onerror = rej;
    r.readAsDataURL(blob);
  });
}
