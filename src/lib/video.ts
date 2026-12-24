import list from "../../content/videos.json";

/** [short side in pixels, file, kilobits per second], largest first */
export type Tier = [number, string, number];
type Info = { tiers: Tier[]; loop?: string };

export const videoInfo = (src: string) => (list as unknown as Record<string, Info>)[src.replace(/^\/+/, "")] as Info | undefined;

type Line = { downlink?: number; effectiveType?: string; saveData?: boolean };
const line = () => (navigator as Navigator & { connection?: Line }).connection;

/** Kilobits per second this visitor can expect, or null when the browser won't say (Safari, Firefox). */
export function lineSpeed(): number | null {
  const c = line();
  if (!c) return null;
  if (c.saveData) return 400;
  const cap = { "slow-2g": 100, "2g": 200, "3g": 900 }[c.effectiveType ?? ""] ?? Infinity;
  return Math.min(cap, (c.downlink ?? 5) * 1000);
}
/** Background clips play for everyone except people who asked for less data or less motion, or who are on 2G. */
export function canSave() {
  const c = line();
  return !!c?.saveData || /2g/.test(c?.effectiveType ?? "") || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
/** The sharpest size that the line can carry and the screen can show. */
export function best(tiers: Tier[], kbps: number | null, px: number): Tier {
  const fits = tiers.filter((t) => (kbps === null ? t[0] <= 720 : t[2] * 1.5 <= kbps));
  const ok = fits.length ? fits : tiers.slice(-1);
  // the smallest one that still covers the pixels on screen, else the largest allowed
  return [...ok].reverse().find((t) => t[0] >= px * 0.9) ?? ok[0];
}
