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

const ROOT = new URL("..", import.meta.url).pathname;
const DIST = join(ROOT, "dist");
const PUBLIC = join(ROOT, "public");
const content = JSON.parse(readFileSync(join(ROOT, "content/site.json"), "utf8"));
const template = readFileSync(join(DIST, "index.html"), "utf8");

const SITE = "https://www.cyriladesegha.com";
const s = content.settings;
const seo = s.seo || {};
const NAME = s.name;
const now = (content.meta?.updatedAt ? new Date(content.meta.updatedAt) : new Date()).toISOString();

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

/* ---------- structured data shared by every page ---------- */
const person = {
  "@type": "Person",
  "@id": `${SITE}/#person`,
  name: NAME,
  alternateName: s.alias,
  jobTitle: s.title,
  description: clip(seo.description || content.hero.intro, 300),
  url: `${SITE}/`,
  image: abs(s.portrait) || undefined,
  email: s.email ? `mailto:${s.email}` : undefined,
  address: seo.locality || seo.country ? { "@type": "PostalAddress", addressLocality: seo.locality || undefined, addressCountry: seo.country || undefined } : undefined,
  sameAs: (content.social || []).map((x) => x.url).filter((u) => /^https?:/.test(u) && !/\/reel\//.test(u)),
  knowsAbout: seo.knowsAbout?.length ? seo.knowsAbout : undefined,
};
const website = {
  "@type": "WebSite",
  "@id": `${SITE}/#website`,
  url: `${SITE}/`,
  name: `${NAME} (${s.alias})`,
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

pages.push({
  path: "/",
  title: s.pageTitle,
  description: seo.description || content.hero.intro,
  image: DEFAULT_IMAGE,
  type: "profile",
  priority: "1.0",
  graph: [website, person, { "@type": "ProfilePage", "@id": `${SITE}/#home`, url: `${SITE}/`, name: s.pageTitle, mainEntity: { "@id": `${SITE}/#person` }, isPartOf: { "@id": `${SITE}/#website` } }],
  body: `<h1>${esc(NAME)}, ${esc(s.title)}</h1><p>${esc(content.hero.intro)}</p>`,
});
pages.push({
  path: "/work",
  title: `Work, ${NAME}`,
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
  title: `About, ${NAME}`,
  description: (P.about.paragraphs || [])[0] || content.hero.intro,
  image: DEFAULT_IMAGE,
  type: "profile",
  priority: "0.8",
  graph: [{ "@type": "AboutPage", url: url("/about"), name: `About ${NAME}`, mainEntity: { "@id": `${SITE}/#person` }, isPartOf: { "@id": `${SITE}/#website` } }, person, crumbs([["Home", "/"], ["About", "/about"]])],
  body: `<h1>${esc(P.about.title)}</h1>${(P.about.paragraphs || []).map((t) => `<p>${esc(t)}</p>`).join("")}`,
});
pages.push({
  path: "/blog",
  title: `Blog, ${NAME}`,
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
  title: `Contact, ${NAME}`,
  description: `${P.contact.intro} Hire ${NAME} for product design, UI/UX, front-end, branding and motion.`,
  image: DEFAULT_IMAGE,
  priority: "0.7",
  graph: [{ "@type": "ContactPage", url: url("/contact"), name: `Contact ${NAME}`, mainEntity: { "@id": `${SITE}/#person` } }, crumbs([["Home", "/"], ["Contact", "/contact"]])],
  body: `<h1>${esc(P.contact.title)}</h1><p>${esc(P.contact.intro)}</p>`,
});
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
        creator: { "@id": `${SITE}/#person` }, author: { "@id": `${SITE}/#person` },
        sameAs: (p.links || []).map((l) => l.url).filter((u) => /^https?:/.test(u)) },
      crumbs([["Home", "/"], ["Work", "/work"], [p.title, `/work/${p.slug}`]]),
    ],
    body: `<h1>${esc(p.title)}</h1><p>${esc(p.summary)}</p><p>${esc(p.overview || "")}</p><h2>The problem</h2><p>${esc(p.problem || "")}</p><h2>What I did</h2><ul>${(p.did || []).map((d) => `<li>${esc(d)}</li>`).join("")}</ul>`,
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
  // Readable copy of the page for crawlers and previews that don't run JavaScript.
  html = html.replace('<div id="root"></div>', `<div id="root"></div>\n    <noscript>${nav}<main>${pg.body}</main></noscript>`);
  const file = pg.path === "/" ? join(DIST, "index.html") : join(DIST, `${pg.path.slice(1)}.html`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}
// Keep an untouched shell for the admin and unknown routes.
writeFileSync(join(DIST, "app.html"), template.replace(/<meta name="claude:search"[^>]*>\s*/, "").replace("</head>", `  <meta name="robots" content="noindex" />\n  </head>`));
pages.forEach(render);

/* ---------- sitemaps, robots, llms, manifest ---------- */
// /sitemap.xml is an index that points to two files: one with page links only, one with the
// images on each page (Google's image sitemap format). Both are rebuilt from content/site.json
// on every deploy, so pages and projects added in the admin show up without any extra step.
// Each deploy comes from a content or code change, so the build date is the last change date.
const BUILT = new Date().toISOString().slice(0, 10);
const lastmodFor = (pg) => pg.published || (now.slice(0, 10) > BUILT ? now.slice(0, 10) : BUILT);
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
