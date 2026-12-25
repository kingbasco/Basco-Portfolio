export type Shape = "circle" | "half" | "stripes" | "stack" | "ring" | "bars" | "split" | "dots";

export interface Palette {
  /** poster background */
  bg: string;
  /** poster text */
  ink: string;
  /** one brand accent */
  accent: string;
}

export interface Highlight {
  title: string;
  text: string;
  /** optional screenshot, e.g. "projects/daily-steeze-1.jpg" (file lives in /public) */
  image?: string;
}

export interface ProjectLink {
  label: string;
  url: string;
}

export interface Project {
  slug: string;
  /** used by the filter on the Work page */
  category: "Product design" | "Web development" | "Branding & graphics" | "Motion & video editing";
  /** other groups on the Works page this work also shows under */
  also?: Project["category"][];
  title: string;
  kind: string;
  featured: boolean;
  disciplines: string[];
  role: string;
  status: string;
  stack: string[];
  links: ProjectLink[];
  palette: Palette;
  shape: Shape;
  /** optional cover image in /public, e.g. "projects/daily-steeze.jpg" */
  cover?: string;
  summary: string;
  overview: string;
  problem: string;
  decision: { title: string; text: string };
  did: string[];
  highlights: Highlight[];
  /** case study images, in order. Two "half" images in a row sit side by side. */
  gallery?: GalleryImage[];
  /** optional videos shown as a grid of players after the gallery */
  videos?: { src: string; poster?: string; title: string; label?: string; wide?: boolean; square?: boolean; offHome?: boolean }[];
  /** optional Figma prototype or design link, embedded after the gallery */
  prototype?: string;
  /** optional client quote shown near the end of the case study */
  quote?: { text: string; name: string; role: string; photo?: string };
  note?: string;
  /** series name; works with the same name show as one card on the Works page */
  family?: string;
}

export interface Reel {
  title: string;
  client: string;
  line: string;
  palette: Palette;
  /** optional mp4 in /public, e.g. "reels/innovborders.mp4" */
  video?: string;
  poster?: string;
  /** vertical 9:16 (default), landscape 16:9 or square */
  format?: "vertical" | "landscape" | "square";
}

export interface Testimonial {
  quote: string;
  name: string;
  role: string;
  /** optional photo in /public, e.g. "people/jane.jpg" */
  photo?: string;
  /** true while this is placeholder text; shows a small "Sample" tag on the site */
  sample?: boolean;
}

export interface Role {
  org: string;
  role: string;
  when: string;
  what: string;
}

export type Pillar = {
  name: string;
  line: string;
  skills: string[];
  projects: string[];
};

export interface Post {
  slug: string;
  title: string;
  date: string;
  tags: string[];
  /** project slug whose poster is used as the cover */
  coverFrom: string;
  /** optional cover image, used instead of the project poster */
  cover?: string;
  intro: string;
  sections: { heading: string; body: string[] }[];
}

export interface LinkItem {
  label: string;
  url: string;
}

export interface ToolItem {
  /** a name from the built-in logo set, or any name when `image` is set */
  name: string;
  /** optional uploaded logo, e.g. "uploads/my-tool.svg" */
  image?: string;
}

export interface SiteContent {
  meta?: { updatedAt: string };
  settings: {
    name: string;
    alias: string;
    title: string;
    email: string;
    pageTitle: string;
    resume: string;
    portrait: string;
    /** which part of the photo the hero badge shows: 0 = top, 100 = bottom */
    portraitY?: string;
    logo: string;
    icon: string;
    favicon: string;
    showreel: string;
    since: number;
    /** search engines and link previews */
    seo?: {
      description?: string;
      image?: string;
      locality?: string;
      country?: string;
      knowsAbout?: string[];
      twitter?: string;
      googleVerification?: string;
      bingVerification?: string;
      fullName?: string;
      otherNames?: string[];
      /** profiles elsewhere that belong to you; told to search engines, not shown on the site */
      profiles?: string[];
      titles?: { work?: string; about?: string; blog?: string; contact?: string };
    };
  };
  nav: { cta: string };
  /** the Christmas touch: shows only between the two dates (YYYY-MM-DD) */
  christmas?: { enabled: boolean; message: string; from: string; until: string };
  hero: {
    lines: string[];
    intro: string;
    primary: { label: string; href: string };
    secondary: { label: string; href: string };
    stat: { value: string; label: string; avatars: { initials: string; color: string }[] };
    github: { handle: string; label: string; url: string };
    badge: { name: string; role: string; status: string; aka: string };
    /** floating controls around the hero */
    playground?: { enabled: boolean; note: string; hold: string; done: string };
  };
  clients: string[];
  whatIDo: { title: string; pillars: Pillar[] };
  work: { title: string; link: string; moreTitle: string };
  services: { rowA: string[]; rowB: string[] };
  approach: { title: string; link: string; steps: { title: string; text: string; icon: string }[] };
  toolkit: { title: string; intro: string; left: ToolItem[]; right: ToolItem[] };
  timeline: { title: string; link: string; entries: Role[] };
  stories: {
    title: string;
    link: string;
    brands: string;
    yearsTitle: string;
    yearsLabel: string;
    projectsTitle: string;
    projectsLabel: string;
    available: string;
    book: string;
    testimonials: Testimonial[];
  };
  reels: { title: string; intro: string; items: Reel[] };
  faq: { title: string; intro: string; items: { q: string; a: string }[] };
  blogTeaser: { title: string; link: string };
  footer: {
    heading: string;
    text: string;
    placeholder: string;
    button: string;
    contactLabel: string;
    builtBy: string;
    links: LinkItem[];
  };
  social: { label: string; url: string; icon: string }[];
  pages: {
    work: { title: string; first?: string[]; tracks?: { category: Project["category"]; title: string; text: string }[] };
    about: { title: string; paragraphs: string[]; resume: string; contact: string; badge: string };
    blog: { title: string };
    contact: { title: string; intro: string; button: string; sent: string; hellos: string[] };
    testimonial: { title: string; intro: string; hint: string; consent: string; button: string; sentTitle: string; sent: string };
    notFound: { title: string; sub: string };
  };
  projects: Project[];
  posts: Post[];
}

export interface GalleryImage {
  /** uploaded path or link; empty shows a placeholder at the right size */
  image?: string;
  alt?: string;
  /** full and half are fixed crops; page shows a whole page screenshot you scroll inside */
  size: "full" | "half" | "page";
}
