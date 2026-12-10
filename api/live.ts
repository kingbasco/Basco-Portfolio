import { readFileSync } from "node:fs";
import { join } from "node:path";
import { json } from "./_lib.js";

/** Which content version this deployment was built with, so the admin can tell when a publish is live. */
export function GET() {
  try {
    const c = JSON.parse(readFileSync(join(process.cwd(), "content/site.json"), "utf8")) as { meta?: { updatedAt?: string } };
    return json({ updatedAt: c.meta?.updatedAt ?? null });
  } catch {
    return json({ updatedAt: null });
  }
}
