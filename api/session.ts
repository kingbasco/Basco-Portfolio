import { env, isAuthed, json } from "./_lib.js";

/** Who is signed in, and which services are configured. */
export function GET(req: Request) {
  return json({
    authed: isAuthed(req),
    setup: {
      password: !!env("ADMIN_PASSWORD"),
      github: !!env("GITHUB_TOKEN"),
      email: !!(env("GMAIL_USER") && env("GMAIL_APP_PASSWORD")),
    },
  });
}
