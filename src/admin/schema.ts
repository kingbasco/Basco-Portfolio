/* Every editable part of the site, described once. The editor renders forms from this. */
import { socialNames, stepIcons, toolNames } from "../catalog";
import type { SiteContent } from "../types";

export type Opt = string[] | ((c: SiteContent) => string[]);

export type Field =
  | { type: "text" | "url" | "number" | "color"; key: string; label: string; help?: string; placeholder?: string; wide?: boolean }
  | { type: "textarea"; key: string; label: string; help?: string; placeholder?: string; rows?: number }
  | { type: "select"; key: string; label: string; help?: string; options: Opt }
  | { type: "toggle"; key: string; label: string; help?: string }
  | { type: "image" | "file" | "media"; key: string; label: string; help?: string; accept?: string }
  | { type: "list"; key: string; label: string; help?: string; placeholder?: string; multiline?: boolean; options?: Opt }
  | { type: "tools"; key: string; label: string; help?: string }
  | { type: "group"; key: string; label?: string; help?: string; fields: Field[]; columns?: boolean }
  | {
      type: "repeat";
      key: string;
      label: string;
      help?: string;
      fields: Field[];
      itemLabel: (v: any, i: number) => string;
      newItem: (c: SiteContent) => any;
      open?: boolean;
    };

export type Section = {
  id: string;
  group: string;
  title: string;
  help?: string;
  /** where this section lives in the content; [] = root */
  path: string[];
  fields: Field[];
  /** list of big items (works, posts) edited one at a time */
  collection?: {
    noun: string;
    itemLabel: (v: any) => string;
    itemMeta: (v: any) => string;
    newItem: (c: SiteContent) => any;
    fields: Field[];
    /** page on the site that shows one item, for preview */
    route?: (v: any) => string;
  };
  /** site route to open in the live preview */
  route: string;
  /** element id on that page to scroll the preview to */
  anchor?: string;
};

const slugs = (c: SiteContent) => c.projects.map((p) => p.slug);
const palette: Field = {
  type: "group",
  key: "palette",
  label: "Poster colours",
  help: "Used when there is no image.",
  columns: true,
  fields: [
    { type: "color", key: "bg", label: "Background" },
    { type: "color", key: "ink", label: "Text" },
    { type: "color", key: "accent", label: "Accent" },
  ],
};
const link: Field[] = [
  { type: "text", key: "label", label: "Button text" },
  { type: "text", key: "href", label: "Goes to", help: "A page like /contact or /work, a full https:// link, or resume." },
];

export const sections: Section[] = [
  /* ---------- Site ---------- */
  {
    id: "settings",
    group: "Site",
    title: "Profile & files",
    help: "Your name, email, photo, resume and logos. Anything left empty uses the built-in default.",
    path: ["settings"],
    route: "/",
    fields: [
      { type: "group", key: "", columns: true, fields: [
        { type: "text", key: "name", label: "Full name" },
        { type: "text", key: "alias", label: "Also known as" },
        { type: "text", key: "title", label: "What you do (one line)" },
        { type: "text", key: "email", label: "Public email", help: "Shown on the site." },
        { type: "number", key: "since", label: "Designing since (year)" },
        { type: "text", key: "pageTitle", label: "Browser tab title (home page)" },
      ] },
      { type: "file", key: "resume", label: "Resume (PDF)", accept: "application/pdf", help: "Every “Resume” button opens this." },
      { type: "image", key: "portrait", label: "Your photo", help: "Shown on the hero badge and the About page." },
      { type: "text", key: "portraitY", label: "Photo position on the home badge", help: "0 shows the top of the photo, 100 the bottom. Lower it if your head is cut off." },
      { type: "image", key: "logo", label: "Full logo (optional)", help: "Replaces the built-in basco creative logo in the menu and footer. SVG or PNG with a transparent background." },
      { type: "image", key: "icon", label: "Logo mark (optional)", help: "Replaces the small b mark in the toolkit and footer." },
      { type: "image", key: "favicon", label: "Browser tab icon (optional)", help: "Square image. SVG or PNG." },
      { type: "media", key: "showreel", label: "Showreel video", help: "Plays when someone clicks your badge. Paste a link (YouTube, Vimeo, Google Drive, .mp4) or upload a short clip under 3 MB." },
    ],
  },
  {
    id: "seo",
    group: "Site",
    title: "Search & sharing",
    help: "How the site shows up on Google and when a link is shared. Each case study and blog post uses its own summary and cover automatically. Changes go live with the next publish.",
    path: ["settings", "seo"],
    route: "/",
    fields: [
      { type: "textarea", key: "description", label: "Site description", rows: 3, help: "The line under your name in Google results. About 150 characters works best." },
      { type: "group", key: "", columns: true, fields: [
        { type: "text", key: "fullName", label: "Full name", help: "As on your documents, so people who search it find you." },
      ] },
      { type: "list", key: "otherNames", label: "Other names people search", help: "Nicknames and brand names." },
      { type: "list", key: "profiles", label: "Your other profiles", help: "Links to LinkedIn, Instagram and so on. Not shown on the site; they tell Google these are all you." },
      { type: "group", key: "titles", label: "Page titles in Google", help: "Under 60 characters works best.", fields: [
        { type: "text", key: "work", label: "Works page" },
        { type: "text", key: "about", label: "About page" },
        { type: "text", key: "blog", label: "Blog page" },
        { type: "text", key: "contact", label: "Contact page" },
      ] },
      { type: "image", key: "image", label: "Share image (optional)", help: "Shown when the home page link is shared. 1200 × 630 px. Leave empty to use the built-in card with your photo." },
      { type: "group", key: "", columns: true, fields: [
        { type: "text", key: "locality", label: "City", help: "Helps people nearby find you." },
        { type: "text", key: "country", label: "Country code", help: "Two letters, e.g. NG." },
        { type: "text", key: "twitter", label: "X (Twitter) handle (optional)", help: "e.g. @kingbasco" },
      ] },
      { type: "list", key: "knowsAbout", label: "Skills search engines should link to you" },
      { type: "group", key: "", columns: true, fields: [
        { type: "text", key: "googleVerification", label: "Google Search Console code (optional)", help: "Only the content=\"…\" value from the HTML tag method." },
        { type: "text", key: "bingVerification", label: "Bing Webmaster code (optional)" },
      ] },
    ],
  },
  {
    id: "christmas",
    group: "Site",
    title: "Christmas",
    help: "Lights under the menu, a hat on your badge, snow behind the top of the home page and a greeting. It comes on and goes off by itself on these dates.",
    path: ["christmas"],
    route: "/",
    fields: [
      { type: "toggle", key: "enabled", label: "Show the Christmas touch" },
      { type: "text", key: "message", label: "Greeting", help: "Shown above the headline. Leave empty for no greeting." },
      { type: "group", key: "", columns: true, fields: [
        { type: "text", key: "from", label: "First day", help: "Year-month-day, like 2026-12-20." },
        { type: "text", key: "until", label: "Last day", help: "Year-month-day, like 2027-01-01. Change both dates next year to use it again." },
      ] },
    ],
  },
  {
    id: "nav",
    anchor: "footer",
    group: "Site",
    title: "Menu & footer",
    help: "The button at the top, and everything in the footer.",
    path: [],
    route: "/",
    fields: [
      { type: "text", key: "nav.cta", label: "Top button text" },
      { type: "group", key: "footer", label: "Footer", fields: [
        { type: "text", key: "heading", label: "Heading" },
        { type: "textarea", key: "text", label: "Paragraph", rows: 3 },
        { type: "group", key: "", columns: true, fields: [
          { type: "text", key: "placeholder", label: "Email box placeholder" },
          { type: "text", key: "button", label: "Email box button" },
          { type: "text", key: "contactLabel", label: "Contact label" },
          { type: "text", key: "builtBy", label: "Bottom line" },
        ] },
        { type: "repeat", key: "links", label: "Right-hand links", help: "Use resume as the link to open your resume.", fields: [
          { type: "text", key: "label", label: "Text" },
          { type: "text", key: "url", label: "Link" },
        ], itemLabel: (v) => v.label || "New link", newItem: () => ({ label: "", url: "https://" }) },
      ] },
    ],
  },
  {
    id: "social",
    anchor: "footer",
    group: "Site",
    title: "Social links",
    help: "The icon row in the footer.",
    path: [],
    route: "/",
    fields: [
      { type: "repeat", key: "social", label: "Links", fields: [
        { type: "select", key: "icon", label: "Icon", options: socialNames },
        { type: "text", key: "label", label: "Name (for screen readers)" },
        { type: "url", key: "url", label: "Link" },
      ], itemLabel: (v) => v.label || v.icon, newItem: () => ({ label: "LinkedIn", url: "https://linkedin.com/in/", icon: "linkedin" }) },
    ],
  },

  /* ---------- Home ---------- */
  {
    id: "hero",
    anchor: "top",
    group: "Home page",
    title: "Hero",
    help: "The first thing people see.",
    path: ["hero"],
    route: "/",
    fields: [
      { type: "list", key: "lines", label: "Big headline lines", help: "Each line appears on its own row." },
      { type: "textarea", key: "intro", label: "Intro", rows: 3 },
      { type: "group", key: "primary", label: "Main button", columns: true, fields: link },
      { type: "group", key: "secondary", label: "Second button", columns: true, fields: link },
      { type: "group", key: "stat", label: "Small stat", fields: [
        { type: "group", key: "", columns: true, fields: [
          { type: "text", key: "value", label: "Big text" },
          { type: "text", key: "label", label: "Small text" },
        ] },
        { type: "repeat", key: "avatars", label: "Circles", fields: [
          { type: "text", key: "initials", label: "Letters" },
          { type: "color", key: "color", label: "Colour" },
        ], itemLabel: (v) => v.initials || "Circle", newItem: () => ({ initials: "AB", color: "#6d28d9" }) },
      ] },
      { type: "group", key: "playground", label: "Playground controls", help: "The small live cards beside the hero (theme, background, hold to confirm, gravity). Desktop only.", fields: [
        { type: "toggle", key: "enabled", label: "Show the playground" },
        { type: "text", key: "note", label: "Hint line", wide: true },
        { type: "group", key: "", columns: true, fields: [
          { type: "text", key: "hold", label: "Hold button text" },
          { type: "text", key: "done", label: "After holding" },
        ] },
      ] },
      { type: "group", key: "github", label: "GitHub link", columns: true, fields: [
        { type: "text", key: "handle", label: "Handle" },
        { type: "text", key: "label", label: "Small text" },
        { type: "url", key: "url", label: "Link (leave empty to hide)" },
      ] },
      { type: "group", key: "badge", label: "Hanging badge", columns: true, fields: [
        { type: "text", key: "name", label: "Name" },
        { type: "text", key: "role", label: "Role" },
        { type: "text", key: "status", label: "Status" },
        { type: "text", key: "aka", label: "Nickname line" },
      ] },
    ],
  },
  {
    id: "clients",
    anchor: "clients",
    group: "Home page",
    title: "Client strip",
    help: "The names scrolling under the hero, and the brand count in Real Stories.",
    path: [],
    route: "/",
    fields: [{ type: "list", key: "clients", label: "Clients and collaborators" }],
  },
  {
    id: "whatIDo",
    anchor: "what-i-do",
    group: "Home page",
    title: "What I do",
    help: "The three expanding panels. The 1st, 2nd and 3rd panels keep their animations (wireframe, code, timeline).",
    path: ["whatIDo"],
    route: "/",
    fields: [
      { type: "text", key: "title", label: "Section title" },
      { type: "repeat", key: "pillars", label: "Panels", fields: [
        { type: "text", key: "name", label: "Name" },
        { type: "textarea", key: "line", label: "One-line promise", rows: 2 },
        { type: "list", key: "skills", label: "Skills" },
        { type: "list", key: "projects", label: "Linked works", options: slugs, help: "Pick from your works." },
      ], itemLabel: (v) => v.name || "Panel", newItem: () => ({ name: "New", line: "", skills: [], projects: [] }) },
    ],
  },
  {
    id: "workHome",
    anchor: "work",
    group: "Home page",
    title: "Work highlights",
    help: "Which works show here is set by “Featured” on each work.",
    path: ["work"],
    route: "/",
    fields: [
      { type: "text", key: "title", label: "Section title" },
      { type: "text", key: "link", label: "Link text" },
      { type: "text", key: "moreTitle", label: "Heading above the other works" },
    ],
  },
  {
    id: "services",
    anchor: "services",
    group: "Home page",
    title: "Services marquee",
    help: "The two big scrolling rows.",
    path: ["services"],
    route: "/",
    fields: [
      { type: "list", key: "rowA", label: "Top row" },
      { type: "list", key: "rowB", label: "Bottom row" },
    ],
  },
  {
    id: "approach",
    anchor: "approach",
    group: "Home page",
    title: "My design approach",
    path: ["approach"],
    route: "/",
    fields: [
      { type: "group", key: "", columns: true, fields: [
        { type: "text", key: "title", label: "Section title" },
        { type: "text", key: "link", label: "Link text (empty hides it)" },
      ] },
      { type: "repeat", key: "steps", label: "Cards", fields: [
        { type: "text", key: "title", label: "Title" },
        { type: "textarea", key: "text", label: "Text", rows: 2 },
        { type: "select", key: "icon", label: "Icon", options: Object.keys(stepIcons) },
      ], itemLabel: (v, i) => `${String(i + 1).padStart(2, "0")} ${v.title}`, newItem: () => ({ title: "New step", text: "", icon: "sparkle" }) },
    ],
  },
  {
    id: "toolkit",
    anchor: "toolkit",
    group: "Home page",
    title: "Toolkit",
    help: "Logos either side of your mark. Pick from the built-in logos, or upload your own.",
    path: ["toolkit"],
    route: "/",
    fields: [
      { type: "text", key: "title", label: "Section title" },
      { type: "textarea", key: "intro", label: "Intro", rows: 2 },
      { type: "tools", key: "left", label: "Left side" },
      { type: "tools", key: "right", label: "Right side" },
    ],
  },
  {
    id: "timeline",
    anchor: "experience",
    group: "Home page",
    title: "Timeline",
    help: "Entries are sorted by their start year automatically.",
    path: ["timeline"],
    route: "/",
    fields: [
      { type: "group", key: "", columns: true, fields: [
        { type: "text", key: "title", label: "Section title" },
        { type: "text", key: "link", label: "Resume link text" },
      ] },
      { type: "repeat", key: "entries", label: "Jobs", fields: [
        { type: "group", key: "", columns: true, fields: [
          { type: "text", key: "org", label: "Company" },
          { type: "text", key: "role", label: "Role" },
          { type: "text", key: "when", label: "When", help: "Like 2021-2025 or Since 2024." },
        ] },
        { type: "textarea", key: "what", label: "What you did", rows: 2 },
      ], itemLabel: (v) => `${v.org} · ${v.when}`, newItem: () => ({ org: "Company", role: "Role", when: String(new Date().getFullYear()), what: "" }) },
    ],
  },
  {
    id: "stories",
    anchor: "stories",
    group: "Home page",
    title: "Real Stories",
    help: "The stat cards. Numbers come from your clients, works and “designing since” year.",
    path: ["stories"],
    route: "/",
    fields: [
      { type: "group", key: "", columns: true, fields: [
        { type: "text", key: "title", label: "Section title" },
        { type: "text", key: "link", label: "Link text" },
        { type: "text", key: "brands", label: "After the brand count" },
        { type: "text", key: "yearsTitle", label: "Years card title" },
        { type: "text", key: "yearsLabel", label: "Years card label" },
        { type: "text", key: "projectsTitle", label: "Works card title" },
        { type: "text", key: "projectsLabel", label: "Works card label" },
        { type: "text", key: "available", label: "Availability line" },
        { type: "text", key: "book", label: "Availability button" },
      ] },
    ],
  },
  {
    id: "testimonials",
    anchor: "stories",
    group: "Home page",
    title: "Testimonials",
    help: "The moving quote card, and the page where people write theirs.",
    path: ["stories"],
    route: "/",
    fields: [
      { type: "repeat", key: "testimonials", label: "Quotes you added yourself", open: true, fields: [
        { type: "textarea", key: "quote", label: "Quote", rows: 3 },
        { type: "group", key: "", columns: true, fields: [
          { type: "text", key: "name", label: "Name" },
          { type: "text", key: "role", label: "Role and company" },
        ] },
        { type: "image", key: "photo", label: "Photo (optional)" },
        { type: "toggle", key: "sample", label: "Sample", help: "Sample quotes are hidden on the site. Turn this off to show the quote." },
      ], itemLabel: (v) => `${v.name}${v.sample ? " (sample)" : ""}`, newItem: () => ({ quote: "", name: "", role: "" }) },
    ],
  },
  {
    id: "reels",
    anchor: "reels",
    group: "Home page",
    title: "Motion & reels",
    help: "Every video you add to a project shows here by itself. Use the list below only to choose which ones come first.",
    path: ["reels"],
    route: "/",
    fields: [
      { type: "text", key: "title", label: "Section title" },
      { type: "textarea", key: "intro", label: "Intro", rows: 2 },
      { type: "repeat", key: "items", label: "Shown first", fields: [
        { type: "group", key: "", columns: true, fields: [
          { type: "text", key: "client", label: "Client" },
          { type: "text", key: "title", label: "Title" },
          { type: "text", key: "line", label: "Small line" },
          { type: "select", key: "format", label: "Shape", options: ["vertical", "landscape", "square"] },
        ] },
        { type: "media", key: "video", label: "Video", help: "Paste a YouTube, Vimeo, Google Drive or .mp4 link, or upload a clip under 3 MB." },
        { type: "image", key: "poster", label: "Cover image (optional)" },
        palette,
      ], itemLabel: (v) => `${v.client} · ${v.title}`, newItem: () => ({ title: "New reel", client: "Client", line: "", format: "vertical", palette: { bg: "#1b1030", ink: "#f3eeff", accent: "#8b5cf6" } }) },
    ],
  },
  {
    id: "faq",
    anchor: "faq",
    group: "Home page",
    title: "FAQ",
    help: "Shown on the home and contact pages.",
    path: ["faq"],
    route: "/contact",
    fields: [
      { type: "text", key: "title", label: "Section title" },
      { type: "text", key: "intro", label: "Intro" },
      { type: "repeat", key: "items", label: "Questions", fields: [
        { type: "text", key: "q", label: "Question", wide: true },
        { type: "textarea", key: "a", label: "Answer", rows: 3 },
      ], itemLabel: (v) => v.q || "New question", newItem: () => ({ q: "", a: "" }) },
    ],
  },
  {
    id: "blogTeaser",
    anchor: "blog-teaser",
    group: "Home page",
    title: "Blog teaser",
    path: ["blogTeaser"],
    route: "/",
    fields: [
      { type: "text", key: "title", label: "Section title" },
      { type: "text", key: "link", label: "Link text" },
    ],
  },

  /* ---------- Works & Blog ---------- */
  {
    id: "projects",
    group: "Works & blog",
    title: "Works",
    help: "Add, edit, reorder or remove case studies. Featured works show on the home page. Open a work to add its images.",
    path: ["projects"],
    route: "/work",
    fields: [],
    collection: {
      noun: "work",
      itemLabel: (v) => v.title,
      itemMeta: (v) => `${v.category} · ${v.status}${v.featured ? " · Featured" : ""}`,
      route: (v) => `/work/${v.slug}`,
      newItem: () => ({
        slug: `new-work-${Date.now().toString(36)}`,
        category: "Product design",
        title: "New work",
        kind: "",
        featured: false,
        disciplines: [],
        role: "",
        status: "Live",
        stack: [],
        links: [],
        palette: { bg: "#1d1430", ink: "#ebe6f3", accent: "#8b5cf6" },
        shape: "circle",
        summary: "",
        overview: "",
        problem: "",
        decision: { title: "", text: "" },
        did: [],
        highlights: [],
        gallery: [
          { size: "full", image: "", alt: "" },
          { size: "half", image: "", alt: "" },
          { size: "half", image: "", alt: "" },
          { size: "full", image: "", alt: "" },
        ],
      }),
      fields: [
        { type: "group", key: "", columns: true, fields: [
          { type: "text", key: "title", label: "Title" },
          { type: "text", key: "slug", label: "Web address", help: "Lowercase and dashes, e.g. daily-steeze." },
          { type: "text", key: "kind", label: "Type of project" },
          { type: "select", key: "category", label: "Work group", options: ["Product design", "Web development", "Branding & graphics", "Motion & video editing"], help: "Which group this work shows under on the Works page." },
          { type: "list", key: "also", label: "Also show in", options: ["Product design", "Web development", "Branding & graphics", "Motion & video editing"], help: "Other groups this work belongs to. It still appears once under All." },
          { type: "text", key: "status", label: "Status" },
          { type: "text", key: "role", label: "Your role" },
        ] },
        { type: "toggle", key: "featured", label: "Featured on the home page" },
        { type: "text", key: "family", label: "Part of a series", help: "Give works of the same product the same name, e.g. GetMontra. Each case study then links to the others in the series." },
        { type: "textarea", key: "summary", label: "One-line summary", rows: 2 },
        { type: "image", key: "cover", label: "Cover image", help: "Used on cards and at the top of the case study. Best size 1890 × 1000 px (cards crop the centre). Without one, a poster is drawn in the colours below." },
        palette,
        { type: "select", key: "shape", label: "Poster shape", options: ["circle", "half", "stripes", "stack", "ring", "bars", "split", "dots"] },
        { type: "list", key: "disciplines", label: "Disciplines" },
        { type: "list", key: "stack", label: "Tools and stack" },
        { type: "repeat", key: "links", label: "Links", fields: [
          { type: "text", key: "label", label: "Text" },
          { type: "url", key: "url", label: "Link" },
        ], itemLabel: (v) => v.label || "Link", newItem: () => ({ label: "Visit site", url: "https://" }) },
        { type: "textarea", key: "overview", label: "Overview", rows: 4 },
        { type: "textarea", key: "problem", label: "The problem", rows: 3 },
        { type: "group", key: "decision", label: "The key decision", fields: [
          { type: "text", key: "title", label: "Title" },
          { type: "textarea", key: "text", label: "Text", rows: 3 },
        ] },
        { type: "list", key: "did", label: "What I did", multiline: true },
        { type: "repeat", key: "highlights", label: "Highlights", fields: [
          { type: "text", key: "title", label: "Title" },
          { type: "textarea", key: "text", label: "Text", rows: 2 },
          { type: "image", key: "image", label: "Screenshot (optional)" },
        ], itemLabel: (v) => v.title || "Highlight", newItem: () => ({ title: "", text: "" }) },
        { type: "repeat", key: "gallery", label: "Case study images", help: "Shown after “What I did”, in this order. Full width: 1890 × 1000 px. Half width (two side by side): 914 × 1000 px. Empty slots show a placeholder with the size; delete a slot to hide it.", fields: [
          { type: "select", key: "size", label: "Width", options: ["full", "half", "page"], help: "page = a full-length screenshot of a whole page (e.g. a landing page), shown in a browser window visitors scroll inside. Upload it 2560 px wide, any height." },
          { type: "image", key: "image", label: "Image" },
          { type: "text", key: "alt", label: "Describe the image (for screen readers)", wide: true },
        ], itemLabel: (v) => `${v.size === "half" ? "Half width" : "Full width"}${v.image ? "" : " (placeholder)"}`, newItem: () => ({ size: "full", image: "", alt: "" }) },
        { type: "repeat", key: "videos", label: "Videos (optional)", help: "Shown as players after the images. MP4, about 3–10 MB each works best.", fields: [
          { type: "text", key: "title", label: "Title" },
          { type: "text", key: "label", label: "Small label", help: "e.g. Episode 7" },
          { type: "media", key: "src", label: "Video file" },
          { type: "image", key: "poster", label: "Still shown before it plays" },
          { type: "toggle", key: "wide", label: "Landscape (16:9)", help: "Turn on for wide videos. They play full width instead of as a phone-shaped card." },
          { type: "toggle", key: "square", label: "Square (1:1)", help: "Turn on for square videos, such as Instagram feed clips." },
          { type: "toggle", key: "offHome", label: "Keep off the home page", help: "Every video also plays in the Motion & Reels strip unless this is on." },
        ], itemLabel: (v) => v.title || "Video", newItem: () => ({ title: "", label: "", src: "", poster: "" }) },
        { type: "text", key: "prototype", label: "Figma prototype link (optional)", wide: true, help: "Paste a Figma prototype or design link to embed it after the images. In Figma, set Share to “Anyone with the link can view”, or visitors see a sign-in screen." },
        { type: "group", key: "quote", label: "Client quote (optional)", help: "Shown near the end of the case study. Leave the quote empty to hide it.", fields: [
          { type: "textarea", key: "text", label: "Quote", rows: 3 },
          { type: "group", key: "", columns: true, fields: [
            { type: "text", key: "name", label: "Name" },
            { type: "text", key: "role", label: "Role and company" },
          ] },
          { type: "image", key: "photo", label: "Photo (optional)" },
        ] },
        { type: "textarea", key: "note", label: "Note (optional)", rows: 2, help: "Small honest caveat shown under the case study." },
      ],
    },
  },
  {
    id: "posts",
    group: "Works & blog",
    title: "Blog posts",
    help: "The first post in this list is shown large on the blog page; drag to choose which.",
    path: ["posts"],
    route: "/blog",
    fields: [],
    collection: {
      noun: "post",
      itemLabel: (v) => v.title,
      itemMeta: (v) => `${v.date} · ${(v.tags ?? []).join(", ")}`,
      route: (v) => `/blog/${v.slug}`,
      newItem: (c) => ({
        slug: `new-post-${Date.now().toString(36)}`,
        title: "New post",
        date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
        tags: [],
        coverFrom: c.projects[0]?.slug ?? "",
        intro: "",
        sections: [{ heading: "", body: [""] }],
      }),
      fields: [
        { type: "group", key: "", columns: true, fields: [
          { type: "text", key: "title", label: "Title" },
          { type: "text", key: "slug", label: "Web address" },
          { type: "text", key: "date", label: "Date", help: "Like Dec 9, 2026." },
          { type: "select", key: "coverFrom", label: "Use the poster of", options: slugs },
        ] },
        { type: "image", key: "cover", label: "Cover image (optional)", help: "Square, at least 1000 × 1000 px. The first post shows it large; the others show it as a small square." },
        { type: "list", key: "tags", label: "Tags" },
        { type: "textarea", key: "intro", label: "Intro", rows: 3 },
        { type: "repeat", key: "sections", label: "Sections", open: true, fields: [
          { type: "text", key: "heading", label: "Heading", wide: true },
          { type: "list", key: "body", label: "Paragraphs", multiline: true },
        ], itemLabel: (v) => v.heading || "Section", newItem: () => ({ heading: "", body: [""] }) },
      ],
    },
  },

  /* ---------- Pages ---------- */
  {
    id: "about",
    group: "Pages",
    title: "About page",
    path: ["pages", "about"],
    route: "/about",
    fields: [
      { type: "text", key: "title", label: "Big title" },
      { type: "list", key: "paragraphs", label: "Paragraphs", multiline: true },
      { type: "group", key: "", columns: true, fields: [
        { type: "text", key: "resume", label: "Resume button" },
        { type: "text", key: "contact", label: "Contact button" },
      ] },
      { type: "text", key: "badge", label: "Rotating badge text" },
    ],
  },
  {
    id: "contact",
    group: "Pages",
    title: "Contact page",
    path: ["pages", "contact"],
    route: "/contact",
    fields: [
      { type: "text", key: "title", label: "Big title" },
      { type: "textarea", key: "intro", label: "Intro", rows: 2 },
      { type: "group", key: "", columns: true, fields: [
        { type: "text", key: "button", label: "Send button" },
        { type: "text", key: "sent", label: "Thank-you message" },
      ] },
      { type: "list", key: "hellos", label: "Greetings on the sticker" },
    ],
  },
  {
    id: "testimonialPage",
    group: "Pages",
    title: "Testimonial page",
    help: "The private page people open from your link to write a testimonial. The link itself is under Home page, Testimonials.",
    path: ["pages", "testimonial"],
    route: "/testimonial",
    fields: [
      { type: "text", key: "title", label: "Big title" },
      { type: "textarea", key: "intro", label: "Intro", rows: 2 },
      { type: "textarea", key: "hint", label: "Question above the box", rows: 2 },
      { type: "textarea", key: "consent", label: "Permission tick box", rows: 2 },
      { type: "text", key: "button", label: "Send button" },
      { type: "text", key: "sentTitle", label: "Thank-you title" },
      { type: "textarea", key: "sent", label: "Thank-you message", rows: 2 },
    ],
  },
  {
    id: "otherPages",
    group: "Pages",
    title: "Works, blog & 404 pages",
    path: ["pages"],
    route: "/work",
    fields: [
      { type: "text", key: "work.title", label: "Works page title" },
      { type: "list", key: "work.first", label: "Strongest works, shown first", options: slugs, help: "In order. The first one is the big piece on page 1. Every other work follows by itself, with works from the same series spread apart." },
      { type: "repeat", key: "work.tracks", label: "Work groups", help: "The groups on the Works page, in order. The group must match the one picked on each work.", fields: [
        { type: "select", key: "category", label: "Group", options: ["Product design", "Web development", "Branding & graphics", "Motion & video editing"] },
        { type: "text", key: "title", label: "Heading" },
        { type: "textarea", key: "text", label: "One-line intro", rows: 2 },
      ], itemLabel: (v) => v.title || v.category || "Group", newItem: () => ({ category: "Product design", title: "", text: "" }) },
      { type: "text", key: "blog.title", label: "Blog page title" },
      { type: "text", key: "notFound.title", label: "Missing page title" },
      { type: "text", key: "notFound.sub", label: "Missing page text" },
    ],
  },
];

export const groups = Array.from(new Set(sections.map((s) => s.group)));
export { toolNames };
