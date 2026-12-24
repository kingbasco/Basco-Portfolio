import { createHash } from "node:crypto";

const hash = (v) => createHash("sha256").update(JSON.stringify(v ?? null)).digest("hex").slice(0, 12);

/** A short fingerprint of the content behind each public page. */
export function pageHash(c) {
  const P = c.pages || {};
  const brief = (c.projects || []).map((p) => [p.slug, p.title, p.cover]);
  const out = {
    "/": hash([c.hero, c.whatIDo, c.services, c.approach, c.timeline, c.reels, c.faq, c.settings?.portrait]),
    "/work": hash([P.work, brief]),
    "/about": hash([P.about, c.timeline, c.toolkit]),
    "/blog": hash([P.blog, (c.posts || []).map((p) => [p.slug, p.title])]),
    "/contact": hash([P.contact, c.faq]),
  };
  for (const p of c.projects || []) out[`/work/${p.slug}`] = hash(p);
  for (const p of c.posts || []) out[`/blog/${p.slug}`] = hash(p);
  return out;
}
