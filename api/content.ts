import { isAuthed, json, pingDeployHook, readFile, sameOrigin, writeFile } from "./_lib.js";

const PATH = "content/site.json";

/** Latest content straight from GitHub (newer than the live site while a deploy is running). */
export async function GET(req: Request) {
  if (!isAuthed(req)) return json({ error: "Please sign in." }, 401);
  try {
    const f = await readFile(PATH);
    if (!f) return json({ error: "content/site.json is missing from the repo." }, 404);
    return json({ content: JSON.parse(f.text), sha: f.sha });
  } catch (e) {
    return json({ error: (e as Error).message }, 502);
  }
}

/** Publish: commit the edited content. `sha` guards against overwriting a newer version. */
export async function PUT(req: Request) {
  if (!sameOrigin(req)) return json({ error: "Not allowed." }, 403);
  if (!isAuthed(req)) return json({ error: "Your session ended. Please sign in again." }, 401);
  const body = (await req.json().catch(() => null)) as { content?: Record<string, unknown>; sha?: string; summary?: string } | null;
  const c = body?.content;
  if (!c || typeof c !== "object" || !c.settings || !Array.isArray(c.projects) || !Array.isArray(c.posts)) {
    return json({ error: "That content doesn’t look complete, so it wasn’t saved." }, 400);
  }
  const text = JSON.stringify(c, null, 2) + "\n";
  if (text.length > 900_000) return json({ error: "Content is too large to save." }, 413);
  try {
    const summary = String(body?.summary || "Update site content").slice(0, 120);
    const r = await writeFile(PATH, Buffer.from(text).toString("base64"), `${summary} (via admin)`, body?.sha);
    if ("conflict" in r) return json({ error: "The content was changed somewhere else since you opened it. Reload to get the latest, then redo your edit.", conflict: true }, 409);
    await pingDeployHook();
    return json({ ok: true, sha: r.sha, commit: r.commit });
  } catch (e) {
    return json({ error: (e as Error).message }, 502);
  }
}
