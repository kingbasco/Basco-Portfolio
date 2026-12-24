import nodemailer from "nodemailer";
import { env } from "./_lib.js";

/** Emails Basco through Resend when its key is set, or Gmail as a fallback. */
export async function sendMail(m: { subject: string; text: string; html: string; replyTo?: string }): Promise<"ok" | "unset" | "failed"> {
  const resendKey = env("RESEND_API_KEY");
  const user = env("GMAIL_USER");
  const pass = env("GMAIL_APP_PASSWORD").replace(/\s+/g, "");
  const to = env("CONTACT_TO") || user;
  if (!to || (!resendKey && !(user && pass))) return "unset";
  try {
    if (resendKey) {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: senderFrom(env("RESEND_FROM")),
          to: to.split(",").map((x) => x.trim()).filter(Boolean),
          ...(m.replyTo ? { reply_to: m.replyTo } : {}),
          subject: m.subject,
          text: m.text,
          html: m.html,
        }),
      });
      if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 200)}`);
    } else {
      const t = nodemailer.createTransport({ host: "smtp.gmail.com", port: 465, secure: true, auth: { user, pass } });
      await t.sendMail({ from: `"Portfolio" <${user}>`, to, replyTo: m.replyTo, subject: m.subject, text: m.text, html: m.html });
    }
    return "ok";
  } catch (e) {
    console.error("mail failed", (e as Error).message);
    return "failed";
  }
}

/** Sender shown in the inbox. A bare address gets Basco's name in front of it. */
function senderFrom(value: string) {
  const v = value.trim() || "hello@cyriladesegha.com";
  return v.includes("<") ? v : `Cyril Adesegha <${v}>`;
}
