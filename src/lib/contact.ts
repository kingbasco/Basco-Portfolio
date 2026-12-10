/* Sends a message from a site form to Basco's inbox through /api/contact. */
export type ContactPayload = {
  name?: string;
  email: string;
  phone?: string;
  message?: string;
  source: "contact" | "footer";
  /** hidden field: humans leave it empty, bots fill it */
  website?: string;
  /** when the form was shown; very fast submits are treated as bots */
  shownAt: number;
};

export async function sendMessage(p: ContactPayload): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(p),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) return { ok: false, error: data.error || "Your message could not be sent. Please try again, or email me directly." };
    return { ok: true };
  } catch {
    return { ok: false, error: "No connection. Check your internet and try again." };
  }
}
