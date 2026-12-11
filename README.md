# Basco portfolio

Cyril Adesegha's portfolio. Vite, React 19, TypeScript, Tailwind CSS v4, Motion and Lenis.

## Run it

```bash
npm install
npm run dev       # local dev server
npm run build     # type-check and build to dist/
npm run preview   # serve the built site
```

## Edit content

Everything you see comes from `src/content.ts`: projects, case studies, reels, experience, tools and links.

## Add your images and video

Put files in `public/` and point to them from `src/content.ts`:

| File | Where it shows |
| --- | --- |
| `public/logo.svg` | Nav, next to the wordmark (shown automatically when present) |
| `public/portrait.jpg` | About section (shown automatically when present) |
| `public/reels/showreel.mp4` | Plays from the hero reel card |
| `public/projects/<name>.jpg` + `cover: "projects/<name>.jpg"` | Project card and case-study banner |
| `image: "projects/<name>-1.jpg"` on a highlight | Screenshot inside the case study |
| `public/reels/<name>.mp4` + `video: "reels/<name>.mp4"` | Reel strip and player |

Without an image, each project shows a typographic poster in its own brand colours.

## Deploy to GitHub Pages

1. Create a GitHub repository and push this folder to the `main` branch.
2. In the repository, open **Settings > Pages** and set **Source** to **GitHub Actions**.
3. Every push to `main` builds and publishes the site. The workflow is `.github/workflows/deploy.yml`.

The site uses relative paths (`base: "./"`), so it works at `https://<user>.github.io/<repo>/` and on a custom domain.
Project pages use URLs like `#work-daily-steeze`, so they can be shared and the back button works.

## Editing the site (admin)

Everything on the site lives in `content/site.json` and is edited at **/admin**.
Publishing commits that file to GitHub; Vercel rebuilds and the change is live in about a minute.
Uploaded images and files go to `public/uploads/`.

Vercel environment variables (Project → Settings → Environment Variables):

| Name | What it is |
| --- | --- |
| `ADMIN_PASSWORD` | Password for /admin |
| `GITHUB_TOKEN` | Fine-grained GitHub token, this repo only, Contents: read and write |
| `RESEND_API_KEY` | Resend API key; contact-form messages are sent through Resend |
| `CONTACT_TO` | Inbox for messages |
| `RESEND_FROM` | Optional. Sender once your domain is verified in Resend, e.g. `Portfolio <hello@cyriladesegha.com>` |
| `GMAIL_USER`, `GMAIL_APP_PASSWORD` | Optional fallback when no Resend key is set |

The Vercel project must be connected to this repo (Settings → Git) so each publish deploys automatically.

Edit the site at `/admin`.
