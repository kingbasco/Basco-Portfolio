import { clientIp, json, limited, sameOrigin } from "./_lib.js";
import { sendMail } from "./_mail.js";
import { contactEmailHtml } from "./_email.js";

const clip = (v: unknown, n: number) => String(v ?? "").trim().slice(0, n);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Sends a site form straight to Basco's inbox through Resend (or Gmail as a fallback). */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ error: "Not allowed." }, 403);
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;

  // Bots: a filled hidden field, or a form sent within 2 seconds of loading. Pretend it worked.
  if (clip(b.website, 200) || Date.now() - Number(b.shownAt || 0) < 2000) return json({ ok: true });

  const ip = clientIp(req);
  if (limited(`contact:${ip}`, 5, 10 * 60_000)) return json({ error: "Too many messages in a short time. Please try again in a few minutes." }, 429);

  const name = clip(b.name, 120);
  const email = clip(b.email, 200);
  const phone = clip(b.phone, 40);
  const message = clip(b.message, 5000);
  const source = b.source === "footer" ? "footer" : "contact";
  if (!EMAIL.test(email)) return json({ error: "Please enter a valid email address." }, 400);
  if (source === "contact" && (!name || !message)) return json({ error: "Please add your name and a message." }, 400);

  const subject = source === "footer" ? `Portfolio: ${email} wants to talk` : `Portfolio message from ${name}`;
  const rows = [
    ["Name", name],
    ["Email", email],
    ["Phone", phone],
    ["Sent from", source === "footer" ? "Footer email box" : "Contact page"],
  ].filter(([, v]) => v);
  const text = `${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\n${message}`;
  const html = contactEmailHtml({ name, email, phone, message, source });

  const replyTo = name ? `${name.replace(/[<>"]/g, "")} <${email}>` : email;
  const sent = await sendMail({ subject, text, html, replyTo });
  if (sent === "unset") return json({ error: "The contact form isn’t connected yet. Please email me directly for now." }, 503);
  if (sent === "failed") return json({ error: "Your message couldn’t be sent right now. Please try again, or email me directly." }, 502);
  return json({ ok: true });
}
