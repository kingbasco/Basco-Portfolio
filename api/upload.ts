import { randomBytes } from "node:crypto";
import { isAuthed, json, sameOrigin, writeFile } from "./_lib.js";

const ALLOWED = ["jpg", "jpeg", "png", "webp", "gif", "avif", "svg", "ico", "pdf", "mp4", "webm"];
const MAX = 3_300_000; // Vercel caps request bodies at 4.5 MB, and base64 adds a third

/** Strip anything executable from an uploaded SVG. */
function cleanSvg(text: string) {
  return text
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, "")
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/(href|xlink:href)\s*=\s*("|')\s*javascript:[^"']*\2/gi, "");
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "Not allowed." }, 403);
  if (!isAuthed(req)) return json({ error: "Your session ended. Please sign in again." }, 401);
  const body = (await req.json().catch(() => null)) as { filename?: string; data?: string } | null;
  if (!body?.filename || !body.data) return json({ error: "No file received." }, 400);

  const ext = body.filename.split(".").pop()!.toLowerCase();
  if (!ALLOWED.includes(ext)) return json({ error: `.${ext} files can’t be uploaded. Use ${ALLOWED.join(", ")}.` }, 400);
  let bytes = Buffer.from(body.data, "base64");
  if (bytes.length > MAX) return json({ error: "That file is over 3 MB. Use a smaller file, or paste a link instead." }, 413);
  if (ext === "svg") bytes = Buffer.from(cleanSvg(bytes.toString("utf8")));

  const base = body.filename.replace(/\.[^.]+$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "file";
  const path = `uploads/${new Date().getFullYear()}/${base}-${randomBytes(3).toString("hex")}.${ext}`;
  try {
    await writeFile(`public/${path}`, bytes.toString("base64"), `Upload ${path} (via admin)`);
    return json({ ok: true, path });
  } catch (e) {
    return json({ error: (e as Error).message }, 502);
  }
}
