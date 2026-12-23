import { gh, isAuthed, json, BRANCH } from "./_lib.js";

const TYPES: Record<string, string> = {
  jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", avif: "image/avif",
  svg: "image/svg+xml", ico: "image/x-icon", pdf: "application/pdf", mp4: "video/mp4", webm: "video/webm",
};

/** A freshly uploaded file, read from the private repo so the admin can show it before the site has rebuilt. */
export async function GET(req: Request) {
  if (!isAuthed(req)) return json({ error: "Please sign in." }, 401);
  const path = new URL(req.url, "http://localhost").searchParams.get("path") ?? "";
  const type = TYPES[path.split(".").pop()!.toLowerCase()];
  if (!type || !/^uploads\/[\w\-/]+\.\w+$/.test(path)) return json({ error: "Not found." }, 404);
  const res = await gh(`contents/public/${path}?ref=${BRANCH()}`, { headers: { Accept: "application/vnd.github.raw+json" } });
  if (!res.ok) return json({ error: "Not found." }, res.status === 404 ? 404 : 502);
  return new Response(await res.arrayBuffer(), {
    headers: {
      "Content-Type": type,
      "Cache-Control": "private, max-age=3600",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
    },
  });
}
