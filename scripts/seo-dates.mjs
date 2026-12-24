/**
 * Refreshes content/seo-dates.json: when each page was first published and last really changed.
 * The build uses it so the sitemap only reports true changes. Run `npm run seo:dates` after
 * content edits; a page whose content no longer matches its record is dated as changed today.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { pageHash } from "./page-hash.mjs";

const FILE = "content/seo-dates.json";
const git = (...a) => execFileSync("git", a, { encoding: "utf8", maxBuffer: 1 << 28 });
const today = new Date().toISOString().slice(0, 10);
const old = existsSync(FILE) ? JSON.parse(readFileSync(FILE, "utf8")) : null;
const out = {};
const record = (content, day) => {
  const seen = pageHash(content);
  for (const [path, hash] of Object.entries(seen)) {
    const was = out[path] ?? old?.[path];
    out[path] = !was ? { hash, added: day, changed: day } : was.hash === hash ? was : { ...was, hash, changed: day };
  }
  for (const path of Object.keys(out)) if (!(path in seen)) delete out[path];
};
if (!old) {
  for (const line of git("log", "--reverse", "--format=%H %as", "--", "content/site.json").trim().split("\n")) {
    const [sha, day] = line.split(" ");
    try { record(JSON.parse(git("show", `${sha}:content/site.json`)), day); } catch { /* skip versions that don't parse */ }
  }
}
record(JSON.parse(readFileSync("content/site.json", "utf8")), today);
writeFileSync(FILE, JSON.stringify(out, null, 1) + "\n");
console.log(`seo-dates: ${Object.keys(out).length} pages`);
