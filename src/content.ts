/* =====================================================================
   SITE CONTENT lives in /content/site.json and is edited from /admin.
   This module loads it (or, in admin preview, the unsaved draft) and
   exposes typed pieces to the components.
   ===================================================================== */
import data from "../content/site.json";
import received from "../content/testimonials.json";
import type { Reel, SiteContent, Testimonial } from "./types";

export const DRAFT_KEY = "admin-draft";

/** True when the page is opened from the admin's preview button. */
export const isPreview = typeof window !== "undefined" && new URLSearchParams(window.location.search).has("preview");

function load(): SiteContent {
  if (isPreview) {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) return JSON.parse(raw) as SiteContent;
    } catch {
      /* fall back to the published content */
    }
  }
  return data as unknown as SiteContent;
}

export const content: SiteContent = load();

/** Resolve a stored path (e.g. "uploads/x.webp", "portrait.jpg") or full URL to something the browser can load.
    In preview, freshly uploaded files are read through /api/media because the site has not rebuilt yet. */
export function asset(p: string) {
  if (!p) return "";
  if (/^(https?:|data:|blob:|mailto:)/.test(p)) return p;
  const clean = p.replace(/^\/+/, "");
  if (isPreview && clean.startsWith("uploads/")) return `/api/media?path=${encodeURIComponent(clean)}`;
  return `${import.meta.env.BASE_URL}${clean}`;
}

export const site = {
  ...content.settings,
  links: [] as { label: string; url: string }[],
};
export const projects = content.projects;
export const posts = content.posts;
/**
 * The home page strip: the reels picked in the admin, then every video from every project, so a new
 * video shows up here on its own. Each project's videos are spread out rather than bunched together.
 */
export const reels: Reel[] = (() => {
  const picked = content.reels.items;
  const taken = new Set(picked.map((r) => r.video));
  const rest = content.projects.flatMap((p, k) => {
    const list = (p.videos ?? []).filter((v) => v.src && !v.offHome && !taken.has(v.src) && /\.(mp4|webm|mov|m4v)(\?|$)/i.test(v.src));
    return list.map((v, i) => ({
      at: (i + 0.5) / list.length + ((k * 0.618) % 1) / list.length / 2,
      reel: {
        title: v.title || p.title,
        client: p.family || p.title.split(":")[0],
        line: v.label || "",
        video: v.src,
        poster: v.poster,
        format: v.wide ? "landscape" : v.square ? "square" : "vertical",
        palette: { bg: "#1b1030", ink: "#f3eeff", accent: "#8b5cf6" },
      } satisfies Reel,
    }));
  });
  return [...picked, ...rest.sort((a, b) => a.at - b.at).map((x) => x.reel)];
})();
/* Quotes marked as samples stay in the admin but are not shown on the site. */
/** What people sent through the private link comes first, then quotes added by hand. */
export const testimonials: Testimonial[] = [...(received.items as (Testimonial & { hidden?: boolean })[]).filter((t) => !t.hidden), ...content.stories.testimonials.filter((t) => !t.sample)];
export const pillars = content.whatIDo.pillars;
export const experience = content.timeline.entries;
export const credits = content.clients;
export const resumeUrl = asset(content.settings.resume);
