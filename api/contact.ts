import nodemailer from "nodemailer";
import { clientIp, env, json, limited, sameOrigin } from "./_lib.js";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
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

  // Resend is used when its key is set; Gmail stays as a fallback.
  const resendKey = env("RESEND_API_KEY");
  const user = env("GMAIL_USER");
  const pass = env("GMAIL_APP_PASSWORD").replace(/\s+/g, "");
  if (!resendKey && !(user && pass)) return json({ error: "The contact form isn’t connected yet. Please email me directly for now." }, 503);
  const to = env("CONTACT_TO") || user;
  if (!to) return json({ error: "The contact form isn’t connected yet. Please email me directly for now." }, 503);

  const subject = source === "footer" ? `Portfolio: ${email} wants to talk` : `Portfolio message from ${name}`;
  const rows = [
    ["Name", name],
    ["Email", email],
    ["Phone", phone],
    ["Sent from", source === "footer" ? "Footer email box" : "Contact page"],
  ].filter(([, v]) => v);
  const text = `${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\n${message}`;
  const html = `<div style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.6;color:#1a1424">
    <p style="margin:0 0 4px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#6d28d9">New message from your portfolio</p>
    <table style="border-collapse:collapse;margin:12px 0">${rows
      .map(([k, v]) => `<tr><td style="padding:4px 16px 4px 0;color:#6b6478">${k}</td><td style="padding:4px 0"><strong>${esc(v)}</strong></td></tr>`)
      .join("")}</table>
    ${message ? `<div style="padding:16px;border-left:3px solid #6d28d9;background:#f6f4fa;white-space:pre-wrap">${esc(message)}</div>` : ""}
    <p style="color:#6b6478;font-size:13px">Reply to this email to answer ${esc(name || email)} directly.</p></div>`;

  const replyTo = name ? `${name.replace(/[<>"]/g, "")} <${email}>` : email;
  try {
    if (resendKey) {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: senderFrom(env("RESEND_FROM")),
          to: to.split(",").map((x) => x.trim()).filter(Boolean),
          reply_to: replyTo,
          subject,
          text,
          html,
        }),
      });
      if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 200)}`);
    } else {
      const t = nodemailer.createTransport({ host: "smtp.gmail.com", port: 465, secure: true, auth: { user, pass } });
      await t.sendMail({ from: `"Portfolio" <${user}>`, to, replyTo, subject, text, html });
    }
    return json({ ok: true });
  } catch (e) {
    console.error("contact send failed", (e as Error).message);
    return json({ error: "Your message couldn’t be sent right now. Please try again, or email me directly." }, 502);
  }
}

/** Sender shown in the inbox. A bare address gets Basco's name in front of it. */
function senderFrom(value: string) {
  const v = value.trim() || "hello@cyriladesegha.com";
  return v.includes("<") ? v : `Cyril Adesegha <${v}>`;
}
