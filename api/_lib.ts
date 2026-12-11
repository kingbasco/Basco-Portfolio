/* Shared helpers for the API routes. Files starting with "_" are not routes on Vercel.

   Environment variables (set in Vercel → Project → Settings → Environment Variables):
     ADMIN_PASSWORD      password for /admin
     GITHUB_TOKEN        fine-grained token with "Contents: read and write" on the repo
     GITHUB_REPO         optional, defaults to kingbasco/Basco-Portfolio
     GITHUB_BRANCH       optional, defaults to main
     RESEND_API_KEY      Resend API key; contact emails go through Resend when set
     RESEND_FROM         optional sender, e.g. "Portfolio <hello@cyriladesegha.com>" once the domain is verified
                         in Resend (defaults to onboarding@resend.dev, which only delivers to your Resend account email)
     CONTACT_TO          inbox for messages (required with Resend)
     GMAIL_USER          fallback: Gmail address that sends contact-form emails
     GMAIL_APP_PASSWORD  fallback: 16-character Gmail app password
     VERCEL_DEPLOY_HOOK  optional deploy hook URL, called after each publish
*/
import { createHmac, createHash, timingSafeEqual } from "node:crypto";

export const env = (k: string) => (process.env[k] ?? "").trim();
export const REPO = () => env("GITHUB_REPO") || "kingbasco/Basco-Portfolio";
export const BRANCH = () => env("GITHUB_BRANCH") || "main";

export function json(data: unknown, status = 200, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...headers },
  });
}

export const clientIp = (req: Request) =>
  (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";

/* ---------- tiny in-memory rate limiter (per server instance; good enough against casual abuse) ---------- */
const buckets = new Map<string, { n: number; reset: number }>();
export function limited(key: string, max: number, windowMs: number) {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.reset < now) {
    buckets.set(key, { n: 1, reset: now + windowMs });
    return false;
  }
  b.n += 1;
  return b.n > max;
}

/* ---------- admin session: a signed, expiring cookie ---------- */
const COOKIE = "bp_admin";
const WEEK = 7 * 24 * 60 * 60;

function secret() {
  // Derived from the password and token, so changing either signs everyone out.
  return createHash("sha256").update(`${env("ADMIN_PASSWORD")}::${env("GITHUB_TOKEN")}::basco-admin`).digest();
}
const sign = (v: string) => createHmac("sha256", secret()).update(v).digest("base64url");

export function sessionCookie() {
  const exp = String(Math.floor(Date.now() / 1000) + WEEK);
  return `${COOKIE}=${exp}.${sign(exp)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${WEEK}`;
}
export const clearCookie = () => `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;

export function isAuthed(req: Request) {
  if (!env("ADMIN_PASSWORD")) return false;
  const raw = (req.headers.get("cookie") ?? "").split(/;\s*/).find((c) => c.startsWith(`${COOKIE}=`));
  if (!raw) return false;
  const [exp, sig] = raw.slice(COOKIE.length + 1).split(".");
  if (!exp || !sig || Number(exp) < Date.now() / 1000) return false;
  const a = Buffer.from(sig);
  const b = Buffer.from(sign(exp));
  return a.length === b.length && timingSafeEqual(a, b);
}

export function passwordMatches(given: string) {
  const want = env("ADMIN_PASSWORD");
  if (!want) return false;
  const a = createHash("sha256").update(given).digest();
  const b = createHash("sha256").update(want).digest();
  return timingSafeEqual(a, b);
}

/** Blocks cross-site form posts: the request must come from this site. */
export function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === new URL(req.url).host;
  } catch {
    return false;
  }
}

/* ---------- GitHub contents API ---------- */
export async function gh(path: string, init: RequestInit = {}) {
  return fetch(`${env("GITHUB_API") || "https://api.github.com"}/repos/${REPO()}/${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${env("GITHUB_TOKEN")}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "basco-portfolio-admin",
      ...(init.headers ?? {}),
    },
  });
}

export async function readFile(path: string) {
  const res = await gh(`contents/${encodeURI(path)}?ref=${BRANCH()}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`GitHub read failed (${res.status})`);
  const data = (await res.json()) as { content: string; sha: string };
  return { text: Buffer.from(data.content, "base64").toString("utf8"), sha: data.sha };
}

export async function writeFile(path: string, base64: string, message: string, sha?: string) {
  const res = await gh(`contents/${encodeURI(path)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, content: base64, branch: BRANCH(), ...(sha ? { sha } : {}) }),
  });
  if (res.status === 409 || res.status === 422) {
    const t = await res.text();
    if (/sha/i.test(t)) return { conflict: true as const };
  }
  if (!res.ok) throw new Error(`GitHub write failed (${res.status}): ${(await res.text()).slice(0, 200)}`);
  const data = (await res.json()) as { content: { sha: string }; commit: { sha: string } };
  return { sha: data.content.sha, commit: data.commit.sha };
}

export async function pingDeployHook() {
  const hook = env("VERCEL_DEPLOY_HOOK");
  if (hook) await fetch(hook, { method: "POST" }).catch(() => undefined);
}
