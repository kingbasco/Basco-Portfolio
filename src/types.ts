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
  category: "Product" | "Ecommerce" | "Branding" | "Motion" | "Research";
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
  note?: string;
}

export interface Reel {
  title: string;
  client: string;
  line: string;
  palette: Palette;
  /** optional mp4 in /public, e.g. "reels/innovborders.mp4" */
  video?: string;
  poster?: string;
  /** vertical 9:16 (default) or landscape 16:9 */
  format?: "vertical" | "landscape";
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
  name: "Design" | "Build" | "Create";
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
  intro: string;
  sections: { heading: string; body: string[] }[];
}
