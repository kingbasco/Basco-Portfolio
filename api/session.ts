import { env, isAuthed, json } from "./_lib.js";

/** Who is signed in, and which services are configured. */
export function GET(req: Request) {
  return json({
    authed: isAuthed(req),
    setup: {
      password: !!env("ADMIN_PASSWORD"),
      github: !!env("GITHUB_TOKEN"),
      email: !!(env("RESEND_API_KEY") && env("CONTACT_TO")) || !!(env("GMAIL_USER") && env("GMAIL_APP_PASSWORD")),
      emailVia: env("RESEND_API_KEY") ? "resend" : env("GMAIL_USER") ? "gmail" : null,
    },
  });
}
