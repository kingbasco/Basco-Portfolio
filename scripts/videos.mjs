/**
 * Makes the smaller versions of every video that the site's player offers as quality choices, and
 * the short silent loops used by the motion strip. Needs ffmpeg, so run it on a computer, not on
 * Vercel:  npm run videos  (add originals with  ORIGINALS=map.txt ORIGINALS_DIR=folder , one
 * "projects/x/video.mp4 Original.mp4" pair per line). Results go next to each video and are
 * listed in content/videos.json. A video that isn't listed still plays, just without choices.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const PUB = "public", OUT = "content/videos.json";
const run = (c, a) => execFileSync(c, a, { encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] });
const ff = (a, out) => { const t = out.replace(/(\.\w+)$/, ".tmp$1"); run("nice", ["ffmpeg", "-y", "-v", "error", ...a, t]); renameSync(t, out); };
const probe = (f) => {
  const j = JSON.parse(run("ffprobe", ["-v", "error", "-show_streams", "-show_format", "-of", "json", f]));
  const v = j.streams.find((s) => s.codec_type === "video");
  return { w: v.width, h: v.height, short: Math.min(v.width, v.height), kbps: Math.round((statSync(f).size * 8) / j.format.duration / 1000), dur: +j.format.duration, audio: j.streams.some((s) => s.codec_type === "audio") };
};
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
const originals = Object.fromEntries((process.env.ORIGINALS ? readFileSync(process.env.ORIGINALS, "utf8").trim().split("\n") : []).map((l) => l.split(" ")).map(([a, b]) => [a, join(process.env.ORIGINALS_DIR, b)]));

const TIERS = { 1080: [23, 2600, 128], 720: [24, 1500, 112], 480: [26, 700, 80], 360: [28, 330, 56] }; // crf, max kbps, audio kbps
const list = existsSync(OUT) ? JSON.parse(readFileSync(OUT, "utf8")) : {};
const files = ["projects", "uploads"].map((d) => join(PUB, d)).filter(existsSync).flatMap(walk).filter((f) => f.endsWith(".mp4") && !/\.(\d+|loop|tmp)\.mp4$/.test(f)).sort();

for (const f of files) {
  const key = f.slice(PUB.length + 1);
  const size = statSync(f).size;
  if (list[key]?.size === size && list[key].tiers.every(([, x]) => existsSync(join(PUB, x)))) continue; // already done
  const own = probe(f);
  const src = originals[key] ?? f;
  const from = originals[key] ? probe(src) : own;
  const tiers = [[own.short, key, own.kbps]];
  let above = own.kbps;
  for (const [t, [crf, max, ab]] of Object.entries(TIERS).map(([a, b]) => [+a, b]).sort((a, b) => b[0] - a[0])) {
    if (t === own.short || t > from.short || (t > own.short && src === f)) continue;
    const out = f.replace(/\.mp4$/, `.${t}.mp4`);
    if (!existsSync(out)) {
      const side = from.w < from.h ? `scale=${t}:-2` : `scale=-2:${t}`;
      ff(["-i", src, "-vf", `${side}:flags=lanczos`, "-c:v", "libx264", "-preset", t >= 720 ? "medium" : "slow", "-crf", crf, "-maxrate", `${max}k`, "-bufsize", `${max * 2}k`, "-pix_fmt", "yuv420p", "-g", "60", ...(from.audio ? ["-c:a", "aac", "-b:a", `${ab}k`] : ["-an"]), "-map_metadata", "-1", "-movflags", "+faststart"].map(String), out);
    }
    const k = probe(out).kbps;
    // Skip a size that saves next to nothing over the one above it.
    if (t < own.short && k > above * 0.85) { rmSync(out); continue; }
    if (t < own.short) above = k;
    tiers.push([t, out.slice(PUB.length + 1), k]);
  }
  list[key] = { ...list[key], size, tiers: tiers.sort((a, b) => b[0] - a[0]) };
  writeFileSync(OUT, JSON.stringify(list, null, 1) + "\n");
  console.log(key, JSON.stringify(list[key].tiers.map(([t, , k]) => `${t}:${k}`)));
}
for (const k of Object.keys(list)) if (!existsSync(join(PUB, k))) delete list[k];

// Motion strip on the home page: 8 seconds of every video, no sound, sharp at twice the card's size.
const START = { "projects/betaminds-africa-feed-showcase/video.mp4": 0, "projects/foremost-institute-website-mockup/video.mp4": 0, "projects/zent-store-setup-intro/video.mp4": 0, "projects/bring-it-on-follow-us/video.mp4": 2, "projects/light-nation-akure-logo-intro/video.mp4": 0, "projects/lily-app-promo/video.mp4": 7, "projects/worksphere-by-eridan/video.mp4": 1, "projects/nobox-search/video.mp4": 18, "projects/nobox-introduction/video.mp4": 9, "projects/innovborders-100-dollar-challenge/video.mp4": 2, "projects/pluhg-app-promo/promo.mp4": 30, "projects/innovborders-founder-reels/meet-peace.mp4": 0, "projects/innovborders-founder-reels/services.mp4": 13, "projects/innovborders-founder-reels/questions.mp4": 0, "projects/creator-os/v09.mp4": 4, "projects/betaminds-africa-promo/video.mp4": 8, "projects/buzzworthy-podcast-intro/intro.mp4": 2 };
for (const key of Object.keys(list)) {
  const out = key.replace(/\.mp4$/, ".loop.mp4");
  if (!existsSync(join(PUB, out))) {
    const src = originals[key] ?? join(PUB, key);
    const p = probe(src);
    const from = START[key] ?? (p.dur > 14 ? p.dur * 0.2 : 0); // skip past the opening on longer pieces
    const fit = p.w < p.h ? "scale=608:-2" : p.w === p.h ? "scale=720:720" : "scale=-2:720";
    ff(["-ss", String(from), "-t", "8", "-i", src, "-an", "-vf", `${fit}:flags=lanczos,fps=30`, "-pix_fmt", "yuv420p", "-map_metadata", "-1", "-c:v", "libx264", "-preset", "slow", "-crf", "24", "-maxrate", "950k", "-bufsize", "1900k", "-movflags", "+faststart"], join(PUB, out));
    console.log("loop", key, statSync(join(PUB, out)).size >> 10, "KB");
  }
  list[key].loop = out;
}
writeFileSync(OUT, JSON.stringify(list, null, 1) + "\n");
console.log("done", Object.keys(list).length);
