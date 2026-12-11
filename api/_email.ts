/**
 * The email Basco receives when someone uses a form on the site.
 * Styled like the site: purple accent, tinted ink, rounded cards, Doto dot headings where the
 * mail app loads web fonts. Light by default (inline styles), dark through prefers-color-scheme
 * for mail apps that support it (Apple Mail, iOS Mail, Outlook.com, Outlook for Mac).
 */

const SITE = "https://www.cyriladesegha.com";

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export type ContactEmail = {
  name: string;
  email: string;
  phone: string;
  message: string;
  source: "contact" | "footer";
};

// Light tokens from src/index.css (:root[data-theme="light"]), used inline.
const L = { paper: "#f6f4fa", card: "#ffffff", ink: "#26193e", muted: "#6b5e82", line: "#e3dded", purple: "#6d28d9", lilac: "#ede6fd", quote: "#f6f2fe" };
// Dark tokens from src/index.css (:root), used in the media query.
const D = { paper: "#0d0d0d", card: "#16131b", ink: "#d4c8ee", muted: "#a295bb", line: "#2a2533", purple: "#8b5cf6", lilac: "#2a1f42", quote: "#1d1826" };

const FONT = "Manrope,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const DOT = `Doto,${FONT}`;

export function contactEmailHtml(m: ContactEmail) {
  const who = m.name || m.email;
  const when = new Date().toLocaleString("en-GB", {
    timeZone: "Africa/Lagos", weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true,
  });
  const heading = m.source === "footer" ? "Someone wants to talk" : "New message";
  const intro =
    m.source === "footer"
      ? `<strong class="ink" style="color:${L.ink}">${esc(m.email)}</strong> left their email in your site’s footer.`
      : `<strong class="ink" style="color:${L.ink}">${esc(who)}</strong> wrote to you from the contact page.`;
  const preheader = m.message ? m.message.replace(/\s+/g, " ").slice(0, 120) : `${who} wants to get in touch.`;
  const replyHref = `mailto:${encodeURIComponent(m.email)}?subject=${encodeURIComponent("Re: your message on cyriladesegha.com")}`;
  const tel = m.phone.replace(/[^\d+]/g, "");

  const rows: [string, string][] = [
    ["Name", m.name ? esc(m.name) : ""],
    ["Email", `<a href="mailto:${esc(m.email)}" class="link" style="color:${L.purple};text-decoration:none">${esc(m.email)}</a>`],
    ["Phone", m.phone ? `<a href="tel:${esc(tel)}" class="ink" style="color:${L.ink};text-decoration:none">${esc(m.phone)}</a>` : ""],
    ["Sent from", m.source === "footer" ? "Footer email box" : "Contact page"],
    ["Received", esc(when)],
  ];
  const details = rows
    .filter(([, v]) => v)
    .map(
      ([k, v], i) => `<tr>
        <td class="muted line lbl" style="padding:14px 0;width:96px;vertical-align:top;font-size:13px;color:${L.muted};${i ? `border-top:1px solid ${L.line};` : ""}">${k}</td>
        <td class="ink line val" style="padding:14px 0;vertical-align:top;font-size:15px;font-weight:600;color:${L.ink};word-break:break-word;${i ? `border-top:1px solid ${L.line};` : ""}">${v}</td>
      </tr>`,
    )
    .join("");

  const button = (href: string, label: string, primary: boolean) =>
    primary
      ? `<a href="${href}" class="btn" style="display:inline-block;background:${L.purple};color:#ffffff;font-family:${FONT};font-size:14px;font-weight:600;text-decoration:none;padding:13px 24px;border-radius:999px;mso-padding-alt:0">${label}</a>`
      : `<a href="${href}" class="btn2" style="display:inline-block;border:1px solid ${L.line};color:${L.ink};font-family:${FONT};font-size:14px;font-weight:600;text-decoration:none;padding:12px 22px;border-radius:999px">${label}</a>`;

  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${heading}</title>
<link href="https://fonts.googleapis.com/css2?family=Doto:wght@700&family=Manrope:wght@400;600;700&display=swap" rel="stylesheet">
<style>
  :root { color-scheme: light dark; supported-color-schemes: light dark; }
  body { margin:0; padding:0; }
  a { text-decoration:none; }
  .dark-only { display:none; }
  @media (max-width:600px) {
    .pad { padding-left:24px !important; padding-right:24px !important; }
    .h1 { font-size:34px !important; }
    .lbl { display:block !important; width:auto !important; padding:14px 0 2px !important; }
    .val { display:block !important; border-top:0 !important; padding:0 0 14px !important; }
  }
  @media (prefers-color-scheme: dark) {
    body, .paper { background:${D.paper} !important; }
    .card { background:${D.card} !important; border-color:${D.line} !important; }
    .ink { color:${D.ink} !important; }
    .muted { color:${D.muted} !important; }
    .line { border-color:${D.line} !important; }
    .link { color:${D.purple} !important; }
    .pill { background:${D.lilac} !important; color:${D.ink} !important; }
    .dot { background:${D.purple} !important; }
    .quote { background:${D.quote} !important; border-color:${D.purple} !important; color:${D.ink} !important; }
    .btn { background:${D.purple} !important; color:#ffffff !important; }
    .btn2 { border-color:${D.line} !important; color:${D.ink} !important; }
    .light-only { display:none !important; }
    .dark-only { display:block !important; }
  }
  /* Outlook.com dark mode */
  [data-ogsc] .light-only { display:none !important; }
  [data-ogsc] .dark-only { display:block !important; }
</style>
</head>
<body class="paper" style="margin:0;padding:0;background:${L.paper};font-family:${FONT};-webkit-font-smoothing:antialiased">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all">${esc(preheader)}&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="paper" style="background:${L.paper}">
<tr><td align="center" style="padding:40px 16px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px">

    <tr><td style="padding:0 4px 24px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td style="vertical-align:middle">
          <a href="${SITE}" style="text-decoration:none">
            <img src="${SITE}/email/logo-light.png" width="168" height="24" alt="Cyril Adesegha" class="light-only" style="display:block;border:0;width:168px;height:auto">
            <!--[if !mso]><!--><img src="${SITE}/email/logo-dark.png" width="168" height="24" alt="Cyril Adesegha" class="dark-only" style="display:none;border:0;width:168px;height:auto;mso-hide:all"><!--<![endif]-->
          </a>
        </td>
        <td align="right" style="vertical-align:middle">
          <span class="pill" style="display:inline-block;background:${L.lilac};color:${L.ink};font-size:12px;font-weight:600;padding:6px 12px;border-radius:999px;white-space:nowrap"><span class="dot" style="display:inline-block;width:6px;height:6px;border-radius:6px;background:${L.purple};vertical-align:middle;margin-right:6px"></span>Portfolio inbox</span>
        </td>
      </tr></table>
    </td></tr>

    <tr><td class="card" style="background:${L.card};border:1px solid ${L.line};border-radius:24px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr><td class="pad" style="padding:40px 40px 8px">
          <h1 class="h1 ink" style="margin:0;font-family:${DOT};font-weight:700;font-size:40px;line-height:1.05;letter-spacing:-0.01em;color:${L.ink}">${heading}</h1>
          <p class="muted" style="margin:14px 0 0;font-size:15px;line-height:1.6;color:${L.muted}">${intro}</p>
        </td></tr>

        ${
          m.message
            ? `<tr><td class="pad" style="padding:24px 40px 8px">
          <div class="quote ink" style="background:${L.quote};border-left:3px solid ${L.purple};border-radius:4px 16px 16px 4px;padding:20px 22px;font-size:16px;line-height:1.65;color:${L.ink};white-space:pre-wrap;word-break:break-word">${esc(m.message)}</div>
        </td></tr>`
            : ""
        }

        <tr><td class="pad" style="padding:20px 40px 4px">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="font-family:${FONT}">${details}</table>
        </td></tr>

        <tr><td class="pad" style="padding:20px 40px 40px">
          ${button(replyHref, "Reply by email", true)}
          ${tel ? `&nbsp;${button(`tel:${esc(tel)}`, "Call", false)}` : ""}
        </td></tr>
      </table>
    </td></tr>

    <tr><td style="padding:24px 8px 0">
      <p class="muted" style="margin:0;font-size:12px;line-height:1.6;color:${L.muted}">
        Hitting reply in your mail app also goes straight to ${esc(who)}.<br>
        Sent by the contact form on <a href="${SITE}" class="link" style="color:${L.purple};text-decoration:none">cyriladesegha.com</a> · Built by Basco ${new Date().getFullYear()}.
      </p>
    </td></tr>

  </table>
</td></tr>
</table>
</body>
</html>`;
}
