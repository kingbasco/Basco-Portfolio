/**
 * Runs after `vite build`. For every public page it writes an HTML file with that page's own
 * title, description, canonical link, Open Graph / Twitter tags and JSON-LD, so search engines
 * and link previews see real content before any JavaScript runs. It also writes the sitemaps
 * (sitemap.xml is an index of sitemap-pages.xml and sitemap-images.xml), robots.txt, llms.txt
 * and site.webmanifest. Everything comes from content/site.json, so pages and projects added
 * in the admin are covered on the next deploy.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { pageHash } from "./page-hash.mjs";

const ROOT = new URL("..", import.meta.url).pathname;
const DIST = join(ROOT, "dist");
const PUBLIC = join(ROOT, "public");
const content = JSON.parse(readFileSync(join(ROOT, "content/site.json"), "utf8"));
const template = readFileSync(join(DIST, "index.html"), "utf8");

const SITE = "https://www.cyriladesegha.com";
const s = content.settings;
const seo = s.seo || {};
const NAME = s.name;

const esc = (t = "") => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const clip = (t = "", n = 158) => {
  t = String(t).replace(/\s+/g, " ").trim();
  if (t.length <= n) return t;
  const cut = t.slice(0, n - 1);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:.]$/, "") + "…";
};
const abs = (p) => (!p ? "" : /^https?:\/\//.test(p) ? p : `${SITE}/${String(p).replace(/^\/+/, "")}`);
const url = (path) => (path === "/" ? `${SITE}/` : `${SITE}${path}`);
const og = (file) => (existsSync(join(PUBLIC, "og", file)) ? `${SITE}/og/${file}` : null);
const DEFAULT_IMAGE = abs(seo.image) || og("default.jpg");
const isoDate = (d) => {
  const t = new Date(d);
  return isNaN(t) ? undefined : t.toISOString().slice(0, 10);
};

/* ---------- when each page was added and last changed (see scripts/seo-dates.mjs) ---------- */
const TODAY = new Date().toISOString().slice(0, 10);
const DATES = existsSync(join(ROOT, "content/seo-dates.json")) ? JSON.parse(readFileSync(join(ROOT, "content/seo-dates.json"), "utf8")) : {};
const HASHES = pageHash(content);
const added = (path) => DATES[path]?.added;
const changed = (path) => (DATES[path]?.hash === HASHES[path] ? DATES[path]?.changed : TODAY) || TODAY;

/* ---------- structured data shared by every page ---------- */
const person = {
  "@type": "Person",
  "@id": `${SITE}/#person`,
  name: NAME,
  alternateName: [...new Set([seo.fullName, s.alias, ...(seo.otherNames || [])].filter(Boolean))],
  jobTitle: s.title,
  description: clip(seo.description || content.hero.intro, 300),
  url: `${SITE}/`,
  image: abs(s.portrait) || undefined,
  email: s.email ? `mailto:${s.email}` : undefined,
  address: seo.locality || seo.country ? { "@type": "PostalAddress", addressLocality: seo.locality || undefined, addressCountry: seo.country || undefined } : undefined,
  sameAs: [...(content.social || []).map((x) => x.url), ...(seo.profiles || [])].filter((u) => /^https?:/.test(u) && !/\/reel\//.test(u)),
  knowsAbout: seo.knowsAbout?.length ? seo.knowsAbout : undefined,
};
// Google reads each page on its own, so a video has to name its creator in full: a bare link to the
// person described on the home page is reported as an invalid type.
const creator = { "@type": "Person", "@id": person["@id"], name: NAME, url: person.url };
const practice = {
  "@type": "Organization",
  "@id": `${SITE}/#practice`,
  name: "Basco Creative",
  url: `${SITE}/`,
  logo: `${SITE}/icon-512.png`,
  foundingDate: s.since ? String(s.since) : undefined,
  founder: { "@id": `${SITE}/#person` },
  address: person.address,
};
const website = {
  "@type": "WebSite",
  "@id": `${SITE}/#website`,
  url: `${SITE}/`,
  name: NAME,
  alternateName: ["Basco", "Basco Creative"],
  description: clip(seo.description || content.hero.intro, 300),
  inLanguage: "en",
  publisher: { "@id": `${SITE}/#person` },
};
const crumbs = (items) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: url(path) })),
});

/* ---------- pages ---------- */
const projectTitle = (p) => {
  const long = `${p.title}: ${p.kind} case study, ${NAME}`;
  return long.length <= 65 ? long : `${p.title}, ${NAME}`;
};
const P = content.pages;
const projects = content.projects || [];
const posts = content.posts || [];
const pages = [];
const workLinks = (list) => `<ul>${list.map((p) => `<li><a href="/work/${p.slug}">${esc(p.title)}</a>: ${esc(p.summary)}</li>`).join("")}</ul>`;
const timeline = () => `<h2>${esc(content.timeline.title)}</h2><ul>${content.timeline.entries.map((e) => `<li>${esc(e.role)}, ${esc(e.org)} (${esc(e.when)}). ${esc(e.what)}</li>`).join("")}</ul>`;
const faq = () => `<h2>${esc(content.faq.title)}</h2>${content.faq.items.map((x) => `<h3>${esc(x.q)}</h3><p>${esc(x.a)}</p>`).join("")}`;

pages.push({
  path: "/",
  title: s.pageTitle,
  description: seo.description || content.hero.intro,
  image: DEFAULT_IMAGE,
  type: "profile",
  priority: "1.0",
  graph: [website, person, practice, { "@type": "ProfilePage", dateModified: `${changed("/")}T00:00:00+01:00`, "@id": `${SITE}/#home`, url: `${SITE}/`, name: s.pageTitle, mainEntity: { "@id": `${SITE}/#person` }, isPartOf: { "@id": `${SITE}/#website` } }],
  body: `<h1>${esc(NAME)} (${esc(s.alias)}), ${esc(s.title)}</h1><p>${esc(content.hero.intro)}</p><h2>${esc(content.whatIDo.title)}</h2>${(content.whatIDo.pillars || []).map((x) => `<h3>${esc(x.name)}</h3><p>${esc(x.line)} ${esc((x.skills || []).join(", "))}.</p>`).join("")}<h2>${esc(content.work.title)}</h2>${workLinks(projects.filter((p) => p.featured).slice(0, 12))}${timeline()}${faq()}`,
});
pages.push({
  path: "/work",
  title: seo.titles?.work || `Works, ${NAME}`,
  description: `${P.work.title}. Case studies by ${NAME} (${s.alias}): ${projects.slice(0, 6).map((p) => p.title).join(", ")}.`,
  image: DEFAULT_IMAGE,
  priority: "0.9",
  graph: [
    { "@type": "CollectionPage", url: url("/work"), name: `Work, ${NAME}`, isPartOf: { "@id": `${SITE}/#website` }, author: { "@id": `${SITE}/#person` },
      hasPart: projects.map((p) => ({ "@type": "CreativeWork", name: p.title, url: url(`/work/${p.slug}`) })) },
    crumbs([["Home", "/"], ["Work", "/work"]]),
  ],
  body: `<h1>${esc(P.work.title)}</h1><ul>${projects.map((p) => `<li><a href="/work/${p.slug}">${esc(p.title)}</a>: ${esc(p.summary)}</li>`).join("")}</ul>`,
});
pages.push({
  path: "/about",
  title: seo.titles?.about || `About, ${NAME}`,
  description: (P.about.paragraphs || [])[0] || content.hero.intro,
  image: DEFAULT_IMAGE,
  type: "profile",
  priority: "0.8",
  graph: [{ "@type": "AboutPage", url: url("/about"), name: `About ${NAME}`, mainEntity: { "@id": `${SITE}/#person` }, isPartOf: { "@id": `${SITE}/#website` } }, person, crumbs([["Home", "/"], ["About", "/about"]])],
  body: `<h1>${esc(P.about.title)}</h1>${(P.about.paragraphs || []).map((t) => `<p>${esc(t)}</p>`).join("")}${timeline()}`,
});
pages.push({
  path: "/blog",
  title: seo.titles?.blog || `Blog, ${NAME}`,
  description: `${P.blog.title}: notes by ${NAME} on design, code and motion. ${posts.slice(0, 3).map((p) => p.title).join(". ")}.`,
  image: DEFAULT_IMAGE,
  priority: "0.8",
  graph: [
    { "@type": "Blog", url: url("/blog"), name: `${P.blog.title}, ${NAME}`, author: { "@id": `${SITE}/#person` },
      blogPost: posts.map((p) => ({ "@type": "BlogPosting", headline: p.title, url: url(`/blog/${p.slug}`), datePublished: isoDate(p.date) })) },
    crumbs([["Home", "/"], ["Blog", "/blog"]]),
  ],
  body: `<h1>${esc(P.blog.title)}</h1><ul>${posts.map((p) => `<li><a href="/blog/${p.slug}">${esc(p.title)}</a></li>`).join("")}</ul>`,
});
pages.push({
  path: "/contact",
  title: seo.titles?.contact || `Contact, ${NAME}`,
  description: `${P.contact.intro} Hire ${NAME} for product design, UI/UX, front-end, branding and motion.`,
  image: DEFAULT_IMAGE,
  priority: "0.7",
  graph: [{ "@type": "ContactPage", url: url("/contact"), name: `Contact ${NAME}`, mainEntity: { "@id": `${SITE}/#person` } }, crumbs([["Home", "/"], ["Contact", "/contact"]])],
  body: `<h1>${esc(P.contact.title)}</h1><p>${esc(P.contact.intro)}</p><p><a href="mailto:${esc(s.email)}">${esc(s.email)}</a></p>${faq()}`,
});
const related = (p) => {
  const i = projects.indexOf(p);
  const rest = [...projects.slice(i + 1), ...projects.slice(0, i)];
  return [...rest.filter((x) => p.family && x.family === p.family), ...rest.filter((x) => !(p.family && x.family === p.family) && x.category === p.category)].slice(0, 6);
};
for (const p of projects) {
  const image = og(`${p.slug}.jpg`) || abs(p.cover) || DEFAULT_IMAGE;
  pages.push({
    path: `/work/${p.slug}`,
    title: projectTitle(p),
    description: p.summary + (p.overview ? ` ${p.overview}` : ""),
    image,
    type: "article",
    priority: p.featured ? "0.8" : "0.6",
    graph: [
      { "@type": "CreativeWork", "@id": `${url(`/work/${p.slug}`)}#work`, name: p.title, headline: `${p.title}: ${p.kind}`, description: clip(p.summary + " " + (p.overview || ""), 300),
        url: url(`/work/${p.slug}`), image: [image, ...(p.gallery || []).filter((g) => g.image).slice(0, 4).map((g) => abs(g.image))],
        genre: p.category, keywords: [...(p.disciplines || []), ...(p.stack || [])].join(", "),
        datePublished: added(`/work/${p.slug}`), dateModified: changed(`/work/${p.slug}`),
        creator: { "@id": `${SITE}/#person` }, author: { "@id": `${SITE}/#person` },
        sameAs: (p.links || []).map((l) => l.url).filter((u) => /^https?:/.test(u)) },
      // Google needs a title, thumbnail and upload date before it will show a video in results.
      ...(added(`/work/${p.slug}`) ? (p.videos || []).filter((v) => v.poster && /\.(mp4|webm)$/.test(v.src || "")).map((v) => ({
        "@type": "VideoObject", name: `${v.title || p.title}, ${p.title}`, description: clip(p.summary, 200), thumbnailUrl: abs(v.poster), contentUrl: abs(v.src),
        uploadDate: `${added(`/work/${p.slug}`)}T09:00:00+01:00`, creator })) : []),
      crumbs([["Home", "/"], ["Work", "/work"], [p.title, `/work/${p.slug}`]]),
    ],
    body: `<h1>${esc(p.title)}</h1><p>${esc(p.summary)}</p><p>${esc(p.overview || "")}</p><h2>The problem</h2><p>${esc(p.problem || "")}</p><h2>What I did</h2><ul>${(p.did || []).map((d) => `<li>${esc(d)}</li>`).join("")}</ul>${p.decision ? `<h2>${esc(p.decision.title)}</h2><p>${esc(p.decision.text)}</p>` : ""}${(p.highlights || []).map((h) => `<h3>${esc(h.title)}</h3><p>${esc(h.text)}</p>`).join("")}<h2>More work</h2>${workLinks(related(p))}`,
  });
}
for (const p of posts) {
  const from = projects.find((x) => x.slug === p.coverFrom);
  const image = abs(p.cover) || og(`post-${p.slug}.jpg`) || (from && (og(`${from.slug}.jpg`) || abs(from.cover))) || DEFAULT_IMAGE;
  const text = [p.intro, ...(p.sections || []).flatMap((x) => [x.heading, ...(x.paragraphs || [x.text || ""])])].filter(Boolean);
  pages.push({
    path: `/blog/${p.slug}`,
    title: `${p.title}, ${NAME}`,
    description: p.intro,
    image,
    type: "article",
    published: isoDate(p.date),
    priority: "0.7",
    graph: [
      { "@type": "BlogPosting", headline: p.title, description: clip(p.intro, 300), url: url(`/blog/${p.slug}`), mainEntityOfPage: url(`/blog/${p.slug}`), image,
        datePublished: isoDate(p.date), dateModified: isoDate(p.date), keywords: (p.tags || []).join(", "),
        author: { "@id": `${SITE}/#person` }, publisher: { "@id": `${SITE}/#person` }, isPartOf: { "@type": "Blog", url: url("/blog") } },
      crumbs([["Home", "/"], ["Blog", "/blog"], [p.title, `/blog/${p.slug}`]]),
    ],
    body: `<article><h1>${esc(p.title)}</h1>${text.map((t) => `<p>${esc(t)}</p>`).join("")}</article>`,
  });
}

/* ---------- write each page ---------- */
const nav = `<nav><a href="/">Home</a> <a href="/work">Work</a> <a href="/about">About</a> <a href="/blog">Blog</a> <a href="/contact">Contact</a></nav>`;
function render(pg) {
  const title = esc(pg.title);
  const desc = esc(clip(pg.description));
  const canonical = url(pg.path);
  const head = [
    `<title>${title}</title>`,
    `<meta name="description" content="${desc}" />`,
    `<link rel="canonical" href="${canonical}" />`,
    ...(s.portrait && (pg.path === "/" || pg.path === "/about") ? [`<link rel="preload" as="image" href="${esc(/^https?:/.test(s.portrait) ? s.portrait : `/${s.portrait.replace(/^\/+/, "")}`)}" fetchpriority="high" />`] : []),
    `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />`,
    `<meta name="author" content="${esc(NAME)}" />`,
    `<meta property="og:site_name" content="${esc(NAME)}" />`,
    `<meta property="og:locale" content="en_GB" />`,
    `<meta property="og:type" content="${pg.type || "website"}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${desc}" />`,
    `<meta property="og:url" content="${canonical}" />`,
    `<meta property="og:image" content="${esc(pg.image)}" />`,
    `<meta property="og:image:alt" content="${title}" />`,
    ...(/\.jpg$/.test(pg.image) && pg.image.includes("/og/") ? [`<meta property="og:image:width" content="1200" />`, `<meta property="og:image:height" content="630" />`] : []),
    ...(pg.published ? [`<meta property="article:published_time" content="${pg.published}" />`, `<meta property="article:author" content="${SITE}/about" />`] : []),
    `<meta name="twitter:card" content="summary_large_image" />`,
    ...(seo.twitter ? [`<meta name="twitter:site" content="${esc(seo.twitter)}" />`, `<meta name="twitter:creator" content="${esc(seo.twitter)}" />`] : []),
    `<meta name="twitter:title" content="${title}" />`,
    `<meta name="twitter:description" content="${desc}" />`,
    `<meta name="twitter:image" content="${esc(pg.image)}" />`,
    ...(seo.googleVerification ? [`<meta name="google-site-verification" content="${esc(seo.googleVerification)}" />`] : []),
    ...(seo.bingVerification ? [`<meta name="msvalidate.01" content="${esc(seo.bingVerification)}" />`] : []),
    `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": pg.graph }).replace(/</g, "\\u003c")}</script>`,
  ].join("\n    ");

  let html = template
    .replace(/<title>[\s\S]*?<\/title>\s*/, "")
    .replace(/<meta name="description"[^>]*>\s*/, "")
    .replace(/<meta property="og:[^>]*>\s*/g, "")
    .replace(/<meta name="claude:search"[^>]*>\s*/, "")
    .replace("</head>", `    ${head}\n  </head>`);
  // The page's text and links, in the HTML itself for crawlers that don't run JavaScript. React replaces it on load.
  html = html.replace('<div id="root"></div>', `<div id="root"><div id="static" style="opacity:0">${nav}<main>${pg.body}</main></div></div>\n    <noscript><style>#static{opacity:1!important;padding:24px;max-width:70ch}</style></noscript>`);
  const file = pg.path === "/" ? join(DIST, "index.html") : join(DIST, `${pg.path.slice(1)}.html`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}
// Keep an untouched shell for the admin and unknown routes.
const shell =  template.replace(/<meta name="claude:search"[^>]*>\s*/, "").replace("</head>", `  <meta name="robots" content="noindex" />\n  </head>`);
writeFileSync(join(DIST, "app.html"), shell);
// Vercel serves this with a real 404 status for addresses that don't exist.
writeFileSync(join(DIST, "404.html"), shell);
pages.forEach(render);
// The private testimonial form: a proper preview when its link is shared, but never listed on Google.
{
  const t = P.testimonial;
  const tags = [
    `<title>${esc(t.title)} | ${esc(NAME)}</title>`,
    `<meta name="robots" content="noindex, nofollow" />`,
    `<meta name="description" content="${esc(t.intro)}" />`,
    `<meta property="og:title" content="${esc(t.title)}" />`,
    `<meta property="og:description" content="${esc(t.intro)}" />`,
    `<meta property="og:image" content="${esc(DEFAULT_IMAGE)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ].join("\n    ");
  writeFileSync(join(DIST, "testimonial.html"), template.replace(/<title>[\s\S]*?<\/title>\s*/, "").replace(/<meta name="description"[^>]*>\s*/, "").replace(/<meta name="claude:search"[^>]*>\s*/, "").replace("</head>", `    ${tags}\n  </head>`));
}

/* ---------- sitemaps, robots, llms, manifest ---------- */
// /sitemap.xml is an index that points to two files: one with page links only, one with the
// images on each page (Google's image sitemap format). Both are rebuilt from content/site.json
// on every deploy, so pages and projects added in the admin show up without any extra step.
const lastmodFor = (pg) => changed(pg.path);
const XML_HEAD = `<?xml version="1.0" encoding="UTF-8"?>`;
const SITEMAP_NS = "http://www.sitemaps.org/schemas/sitemap/0.9";
const IMAGE_NS = "http://www.google.com/schemas/sitemap-image/1.1";

// Only list local images that are really in public/, so the images sitemap has no broken links.
const imageIfReal = (p) => {
  if (!p) return null;
  if (/^https?:\/\//.test(p)) return p.startsWith(SITE) && !existsSync(join(PUBLIC, decodeURIComponent(p.slice(SITE.length)))) ? null : p;
  return existsSync(join(PUBLIC, String(p).replace(/^\/+/, ""))) ? abs(p) : null;
};
const projectBySlug = new Map(projects.map((p) => [p.slug, p]));
const imagesFor = (pg) => {
  const list = [pg.image];
  const project = pg.path.startsWith("/work/") ? projectBySlug.get(pg.path.slice("/work/".length)) : null;
  if (project) list.push(project.cover, ...(project.gallery || []).map((g) => g && g.image));
  const seen = new Set();
  return list
    .map(imageIfReal)
    .filter((u) => u && /\.(jpe?g|png|webp|gif|svg|avif)$/i.test(u) && !seen.has(u) && seen.add(u))
    .slice(0, 1000);
};

writeFileSync(
  join(DIST, "sitemap-pages.xml"),
  `${XML_HEAD}
<urlset xmlns="${SITEMAP_NS}">
${pages
  .map((pg) => `  <url>
    <loc>${url(pg.path)}</loc>
    <lastmod>${lastmodFor(pg)}</lastmod>
    <priority>${pg.priority}</priority>
  </url>`)
  .join("\n")}
</urlset>
`,
);
const imagePages = pages.map((pg) => ({ pg, images: imagesFor(pg) })).filter((x) => x.images.length);
writeFileSync(
  join(DIST, "sitemap-images.xml"),
  `${XML_HEAD}
<urlset xmlns="${SITEMAP_NS}" xmlns:image="${IMAGE_NS}">
${imagePages
  .map(({ pg, images }) => `  <url>
    <loc>${url(pg.path)}</loc>
${images.map((u) => `    <image:image><image:loc>${esc(u)}</image:loc></image:image>`).join("\n")}
  </url>`)
  .join("\n")}
</urlset>
`,
);
const newest = pages.map(lastmodFor).sort().at(-1);
writeFileSync(
  join(DIST, "sitemap.xml"),
  `${XML_HEAD}
<sitemapindex xmlns="${SITEMAP_NS}">
  <sitemap>
    <loc>${SITE}/sitemap-pages.xml</loc>
    <lastmod>${newest}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${SITE}/sitemap-images.xml</loc>
    <lastmod>${newest}</lastmod>
  </sitemap>
</sitemapindex>
`,
);
const imageCount = imagePages.reduce((n, x) => n + x.images.length, 0);
writeFileSync(
  join(DIST, "robots.txt"),
  `User-agent: *
Allow: /
Disallow: /admin
Disallow: /api/

Sitemap: ${SITE}/sitemap.xml
`,
);
writeFileSync(
  join(DIST, "llms.txt"),
  `# ${NAME} (${s.alias})

> ${clip(seo.description || content.hero.intro, 400)}

Also known as: ${[seo.fullName, ...(seo.otherNames || [])].filter(Boolean).join(", ")}.

${s.title}. Designing since ${s.since}. Contact: ${s.email}. Resume: ${abs(s.resume)}

## Pages
- [Work](${url("/work")}): case studies
- [About](${url("/about")}): background, experience and toolkit
- [Blog](${url("/blog")}): notes on design, code and motion
- [Contact](${url("/contact")}): hire or say hello

## Case studies
${projects.map((p) => `- [${p.title}](${url(`/work/${p.slug}`)}): ${clip(p.summary, 200)}`).join("\n")}

## Writing
${posts.map((p) => `- [${p.title}](${url(`/blog/${p.slug}`)}): ${clip(p.intro, 200)}`).join("\n")}

## Elsewhere
${(content.social || []).map((x) => `- [${x.label}](${x.url})`).join("\n")}
`,
);
writeFileSync(
  join(DIST, "site.webmanifest"),
  JSON.stringify(
    {
      name: `${NAME}, ${s.title}`,
      short_name: s.alias || NAME,
      description: clip(seo.description || content.hero.intro, 200),
      start_url: "/",
      scope: "/",
      display: "standalone",
      background_color: "#0d0d0d",
      theme_color: "#8b5cf6",
      icons: [
        { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
        { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
        { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      ],
    },
    null,
    2,
  ),
);
console.log(`seo: ${pages.length} pages, sitemap index (pages + ${imageCount} images on ${imagePages.length} pages), robots.txt, llms.txt, site.webmanifest`);
