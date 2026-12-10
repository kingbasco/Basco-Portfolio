import { clearCookie, clientIp, env, json, limited, passwordMatches, sameOrigin, sessionCookie } from "./_lib.js";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "Not allowed." }, 403);
  if (!env("ADMIN_PASSWORD")) return json({ error: "The admin password hasn’t been set up yet." }, 503);
  if (limited(`login:${clientIp(req)}`, 8, 15 * 60_000)) return json({ error: "Too many attempts. Wait 15 minutes and try again." }, 429);
  const body = (await req.json().catch(() => ({}))) as { password?: string };
  if (!passwordMatches(String(body.password ?? ""))) {
    await new Promise((r) => setTimeout(r, 700));
    return json({ error: "That password isn’t right." }, 401);
  }
  return json({ ok: true }, 200, { "Set-Cookie": sessionCookie() });
}

export function DELETE() {
  return json({ ok: true }, 200, { "Set-Cookie": clearCookie() });
}
