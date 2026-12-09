/* =====================================================================
   SITE CONTENT. Edit this file to update the portfolio.

   Images and video live in /public:
     public/logo.svg                  your logo (shown in the nav if present)
     public/portrait.jpg              your photo for the About section
     public/projects/<name>.jpg       set  cover: "projects/<name>.jpg"
     public/reels/<name>.mp4          set  video: "reels/<name>.mp4"
     public/reels/showreel.mp4        plays from the hero reel card
   Anything left empty falls back to a typographic poster in the
   project's own brand colours.
   ===================================================================== */
import type { Pillar, Post, Project, Reel, Role, Testimonial } from "./types";

export const site = {
  name: "Cyril Adesegha",
  alias: "Basco",
  title: "Product designer & creative technologist",
  email: "adeseghacyril@gmail.com",
  availability: "Open to freelance and contract work",
  showreel: "reels/showreel.mp4",
  links: [
    { label: "Behance, product & UI", url: "https://behance.net/bascocreative" },
    { label: "Behance, brand & graphics", url: "https://behance.net/kingbasco" },
    { label: "GitHub", url: "https://github.com/kingbasco" },
    { label: "LinkedIn", url: "" }, // TODO add your LinkedIn URL. Hidden while empty.
  ],
};

export const projects: Project[] = [
  {
    slug: "daily-steeze",
    category: "Ecommerce",
    title: "Daily Steeze",
    kind: "Fashion ecommerce",
    featured: true,
    disciplines: ["Product design", "Ecommerce UX", "Front-end"],
    role: "Storefront, staff tools and implementation",
    status: "Live",
    stack: ["Next.js", "Supabase", "Vercel", "Resend", "Stripe"],
    links: [{ label: "Visit dailysteeze.com", url: "https://dailysteeze.com" }],
    palette: { bg: "#4A2C1D", ink: "#F3E7D6", accent: "#2F6B45" },
    shape: "stack",
    summary: "A fashion store built around how people spot a shirt: by its colour first.",
    overview:
      "Daily Steeze is a fashion store designed to present products clearly and keep the shopping journey short. I worked on both sides of the screen: the shopper choosing a shirt, and the team keeping its sizes in stock.",
    problem:
      "A shopper might recognise a shirt by its colour before they know its name. Hiding colours in a dropdown makes people hunt for the thing they already noticed.",
    decision: {
      title: "Colour comes first",
      text: "One homepage card per design, a separate card for every colourway in the shop, and a product page that opens on the colour you clicked with matching photos. That colour stays with you from the listing, through size selection, into the bag.",
    },
    did: [
      "Structured discovery, categories, product pages, variants, cart and checkout.",
      "Designed the staff side after checkout: size-level stock, shipment tracking and customer emails.",
      "Made guest checkout show delivery totals before payment.",
      "Turned the brand (cream, chocolate brown, a green footer, a white logo on brown) into a calm storefront.",
    ],
    highlights: [
      { title: "Colourway cards", text: "Every colour gets its own card, so browsing matches how people look." },
      { title: "Opens on your colour", text: "Photos and selection stay in the colour you clicked." },
      { title: "Size-level stock", text: "Staff manage inventory per size, not per product." },
      { title: "Totals before payment", text: "Guests see delivery costs before they reach Stripe." },
      { title: "Paid-order rule", text: "A successful Stripe payment marks an order as paid, separate from the later bank payout." },
    ],
    note: "The paid-order rule is shown as a design requirement. Payment reconciliation was still being verified in production.",
  },
  {
    slug: "getmontra",
    category: "Product",
    title: "GetMontra",
    kind: "Personal finance",
    featured: true,
    disciplines: ["Product design", "UI/UX", "AI-assisted build"],
    role: "Product structure, dashboards and implementation",
    status: "In development",
    stack: ["React", "Cloudflare R2", "Google OAuth", "AI integration"],
    links: [{ label: "Visit getmontra.dev", url: "https://getmontra.dev" }],
    palette: { bg: "#0F1A14", ink: "#E6F5EA", accent: "#B9F27C" },
    shape: "bars",
    summary: "A money workspace that turns bank data into calm, readable decisions.",
    overview:
      "GetMontra helps people understand and manage their money in one connected workspace, from transactions and bills to forecasting and a safe-to-spend figure.",
    problem:
      "Finance products pile up numbers. The hard part is structure: what someone needs to see first, and how a dozen connected features stay understandable together.",
    decision: {
      title: "One question per screen",
      text: "Each area answers one question. What came in? What is due? What can I spend? Bills, recurring payments and the money calendar all feed the same safe-to-spend number instead of competing for attention.",
    },
    did: [
      "Structured the product: dashboard, transactions, statements and bank connections, net worth, recurring payments, bills, money calendar, forecasting, budgets, goals, reports and Montra AI.",
      "Designed dense dashboards and the transaction experience.",
      "Turned requirements into reusable interface patterns.",
      "Built with AI-assisted workflows: email and Google sign-in, protected pages, profile uploads and statement import.",
    ],
    highlights: [
      { title: "Financial dashboard", text: "The overview that ties every module together." },
      { title: "Safe to spend", text: "One number built from bills, recurring payments and goals." },
      { title: "Money calendar", text: "What is coming, laid out by day, with forecasting." },
      { title: "Smart rules", text: "Transactions sort themselves after the first decision." },
      { title: "Montra AI", text: "Ask about your own money in plain language." },
    ],
    note: "Statement import, test payment plans and parts of the AI integration ran in a test environment. The public site may differ.",
  },
  {
    slug: "apply-flow",
    category: "Product",
    title: "Apply Flow",
    kind: "Education platform",
    featured: true,
    disciplines: ["Product design", "Front-end", "AI-assisted build"],
    role: "Product design and front-end for EC Africa",
    status: "Live",
    stack: ["React 19", "TypeScript", "Vite", "Supabase", "Vercel"],
    links: [
      { label: "Open the app", url: "https://apply-flow-one.vercel.app" },
      { label: "Code on GitHub", url: "https://github.com/kingbasco/Apply-Flow" },
    ],
    palette: { bg: "#DCCFFB", ink: "#1E0B3B", accent: "#6A2BE0" },
    shape: "ring",
    summary: "One platform for learners, staff and admins, each seeing only what they need.",
    overview:
      "Apply Flow runs programme workflows at Emerging Communities (EC Africa): applications, action sprints, submissions, grading and recognition. I designed it for three groups at once: participants, programme staff and administrators.",
    problem:
      "A learner submitting an assignment and the staff member reviewing it need very different screens, yet they work on the same thing. Programme data was spread across several tools.",
    decision: {
      title: "Design by role, not by page",
      text: "The Birthday Studio brief shows the idea. A coordinator sees members celebrating this month with a flyer download beside each name. They sign in with their member login and use approved templates they cannot edit.",
    },
    did: [
      "Designed the application, assignment submission, grading and performance tracking flows.",
      "Brought attendance, group comparisons and certificates into staff dashboards.",
      "Set up role-based access for members, coordinators and admins.",
      "Built the interface as reusable React components.",
    ],
    highlights: [
      { title: "Applications", text: "From applying to being inside the programme." },
      { title: "Sprints and submissions", text: "Multi-step participant workflows." },
      { title: "Grading", text: "Staff review in the same flow as the learner." },
      { title: "Certificates", text: "Including flyers emailed to approved champions." },
      { title: "Birthday Studio", text: "A coordinator view with locked, approved templates." },
    ],
    note: "Birthday Studio and the champion email flow are shown as design examples.",
  },
  {
    slug: "creator-os",
    category: "Motion",
    title: "Creator OS",
    kind: "Video system",
    featured: true,
    disciplines: ["Motion design", "Front-end", "Creative tech"],
    role: "Design and build",
    status: "Personal project",
    stack: ["React", "Remotion", "Voice pipeline"],
    links: [{ label: "Code on GitHub", url: "https://github.com/kingbasco/Creator-OS" }],
    palette: { bg: "#1B1030", ink: "#F3EEFF", accent: "#FF8A3D" },
    shape: "split",
    summary: "Video built like software: animated components, composed scene by scene.",
    overview:
      "Creator OS is a production system built on React and Remotion. It brings reusable animated components, scene-based composition, rendering and voice pipelines into one repeatable way of making videos.",
    problem: "Every new video started from an empty timeline. Good motion ideas were rebuilt from scratch instead of reused.",
    decision: {
      title: "Scenes are components",
      text: "A video is a sequence of scenes, and each scene is built from components with props. Change the copy or the brand colour, render again, and the motion stays consistent.",
    },
    did: [
      "Built reusable animated components for titles, captions and product shots.",
      "Structured videos as scene-based compositions.",
      "Set up rendering and voice pipelines.",
      "Rendered a multi-scene vertical video to prove the workflow.",
    ],
    highlights: [
      { title: "Motion components", text: "Titles, captions and UI shots as building blocks." },
      { title: "Scene composition", text: "Planned like a storyboard, built like an app." },
      { title: "Render pipeline", text: "From code to a finished file." },
      { title: "Voice pipeline", text: "Voiceover generated and synced to scenes." },
    ],
  },
  {
    slug: "innovborders",
    category: "Branding",
    title: "InnovBorders",
    kind: "Brand campaigns",
    featured: true,
    disciplines: ["Graphic design", "Branding", "Motion"],
    role: "Campaign design, editorial content and motion",
    status: "Client work",
    stack: ["Social", "Decks", "Reels"],
    links: [],
    palette: { bg: "#47126B", ink: "#FFF4E0", accent: "#FCA311" },
    shape: "circle",
    summary: "One bold identity kept consistent across flyers, decks, carousels and reels.",
    overview:
      "Brand-led communication for InnovBorders: social graphics, programme and campaign materials, presentations, moodboards, editorial carousels and motion for Instagram, all inside an established deep purple and gold identity.",
    problem: "A campaign lives in a dozen formats. Without care, a deck, a story and a reel start to look like three different brands.",
    decision: {
      title: "A reel that reads like a page",
      text: "For an editorial vertical reel I used cream and deep purple, highlighted type, large quotation marks, a waveform and timed captions, so it reads like an editorial page that moves.",
    },
    did: [
      "Designed social flyers and programme materials.",
      "Created presentations, moodboards and editorial carousels.",
      "Edited and animated Instagram content.",
      "Kept every format inside the identity: #47126B, #FCA311 and lavender.",
    ],
    highlights: [
      { title: "Social flyers", text: "Programme and campaign announcements." },
      { title: "Editorial carousels", text: "Information turned into swipeable stories." },
      { title: "Decks and moodboards", text: "Presentations and visual research." },
      { title: "Vertical reel", text: "Highlighted type, waveform and timed captions." },
    ],
  },
  {
    slug: "vephla-university",
    category: "Branding",
    title: "Vephla University",
    kind: "Education comms",
    featured: true,
    disciplines: ["Graphic design", "Creative direction", "Content"],
    role: "Director of Design & Media",
    status: "Ongoing",
    stack: ["Campaigns", "Presentations", "Media"],
    links: [],
    palette: { bg: "#101B35", ink: "#F2F4FA", accent: "#E5383B" },
    shape: "stripes",
    summary: "Scholarship campaigns and department materials that speak in one voice.",
    overview:
      "As Director of Design & Media at Vephla Group, I lead design and media across departments: scholarship campaigns, presentations, design documentation, educational materials and digital communication.",
    problem: "Many departments share one brand. Each team needs material quickly, and consistency slips when everyone designs alone.",
    decision: {
      title: "A shared system teams lean on",
      text: "Deep navy (#101B35) anchors everything, and the logo's red is used sparingly. Reusable layouts for campaigns, decks and documents let departments move fast without drifting off-brand.",
    },
    did: [
      "Lead designers and media staff across departments.",
      "Map learner journeys and review prototypes with stakeholders.",
      "Work with developers on reusable components.",
      "Produce media for online programmes and events.",
    ],
    highlights: [
      { title: "Scholarship campaigns", text: "Promotional materials across social and web." },
      { title: "Decks and reports", text: "Institutional presentations and documentation." },
      { title: "Department materials", text: "Educational content for programmes." },
    ],
  },
  {
    slug: "hertisan",
    category: "Product",
    title: "EC Africa / HERTISAN",
    kind: "Community programmes",
    featured: false,
    disciplines: ["Product design", "UX", "Graphic design"],
    role: "Lead Designer & Technical Lead",
    status: "Ongoing",
    stack: ["Programme design", "Comms"],
    links: [],
    palette: { bg: "#7A1648", ink: "#FCE8F1", accent: "#FFB3D1" },
    shape: "dots",
    summary: "Programme journeys, financial literacy resources and the comms around them.",
    overview:
      "At Emerging Communities I lead visual strategy for incubation programmes and NGO campaigns. With HERTISAN that meant programme experiences, participant workflows, financial literacy resources and communication materials.",
    problem: "Participants move through several stages: apply, onboard, learn, complete. Each step needs clear information, online and off.",
    decision: {
      title: "One message, online and off",
      text: "Digital workflows and printed or social materials were designed together, so participants hear the same thing wherever they meet the programme.",
    },
    did: [
      "Designed multi-stage participant journeys.",
      "Created educational and financial literacy resources.",
      "Produced programme and promotional materials.",
      "Managed system setup and integrations.",
    ],
    highlights: [
      {
        title: "Programme context",
        text: "At one reporting point: 399 applications, 150 participants onboarded and 120 completing the learning journey.",
      },
    ],
    note: "These are programme figures, not design performance metrics.",
  },
  {
    slug: "qnduit",
    category: "Research",
    title: "Qnduit",
    kind: "Product research",
    featured: false,
    disciplines: ["Product strategy", "UX research"],
    role: "Research and product direction",
    status: "Research",
    stack: ["Survey of 185", "Synthesis"],
    links: [],
    palette: { bg: "#1238A8", ink: "#E9F0FF", accent: "#7FB2FF" },
    shape: "bars",
    summary: "185 survey responses turned into a clear view of where job seekers get stuck.",
    overview:
      "Qnduit is a career technology concept explored through research. The study gathered 185 responses on job search friction, user segments, feature demand, willingness to pay and recurring themes.",
    problem: "Plenty of feature ideas (CV tailoring, cover letters, interview prep, tracking) and no evidence about which mattered most.",
    decision: {
      title: "Let research rank the roadmap",
      text: "Demand data and written feedback were combined into product recommendations, so features were ranked by real friction rather than by what was easiest to build.",
    },
    did: [
      "Analysed survey data and written feedback.",
      "Identified user segments and pain points.",
      "Assessed feature demand and willingness to pay.",
      "Turned findings into product recommendations.",
    ],
    highlights: [
      {
        title: "Areas explored",
        text: "CV tailoring, cover letters, interview prep, application tracking, portfolio pages, employer matching and skills gaps.",
      },
    ],
    note: "Research and strategy work. It does not claim the full product was built.",
  },
  {
    slug: "vephla-report-agent",
    category: "Product",
    title: "Vephla Reporting Agent",
    kind: "Reporting automation",
    featured: false,
    disciplines: ["Full-stack", "AI-assisted build"],
    role: "Design and build",
    status: "Test environment",
    stack: ["Cloudflare Workers", "D1", "Migrations", "Tests"],
    links: [{ label: "Code on GitHub", url: "https://github.com/kingbasco/Vephla-Report-Agent" }],
    palette: { bg: "#14182A", ink: "#E8ECFF", accent: "#8B7CFF" },
    shape: "half",
    summary: "A reporting workflow built with production safeguards from the first commit.",
    overview:
      "A reporting workflow on a Cloudflare Worker and D1 database, with repository-based development, migrations, tests and deployment workflows.",
    problem: "Team reports were collected by hand. The goal was a dependable workflow without risking real submissions during the build.",
    decision: {
      title: "Safe by default",
      text: "The project runs as a test environment with production actions switched off: no live submissions, emails or scheduling until it is ready.",
    },
    did: [
      "Turned operational needs into a technical workflow.",
      "Built on Cloudflare Workers and D1.",
      "Managed the repository, migrations and tests.",
      "Set up deployment with production safeguards.",
    ],
    highlights: [],
    note: "Not a live production service.",
  },
  {
    slug: "career-move-strategy",
    category: "Branding",
    title: "Career Move Strategy",
    kind: "Brand identity",
    featured: false,
    disciplines: ["Brand identity", "Art direction"],
    role: "Identity study",
    status: "In progress",
    stack: ["Identity", "Social", "Brand deck"],
    links: [],
    palette: { bg: "#0E6E6A", ink: "#F4FBFA", accent: "#E63946" },
    shape: "circle",
    summary: "Helping a buyer tell, before any sales call, whether the service is for them.",
    overview:
      "The brief asked how a buyer could recognise whether a service fits before speaking to sales. The identity pairs teal layouts with red, black, striped and halftone circles.",
    problem: "Buyers waste time on calls for services that were never right for them.",
    decision: {
      title: "For me, or not for me",
      text: "A flat interface with two choices. The layout gives “For me” more visual weight to show the intended reading. That is an art direction choice, not measured customer behaviour.",
    },
    did: ["Explored the decision graphic.", "Built the identity study.", "Applied it to social posts and a long brand presentation."],
    highlights: [],
  },
];

export const reels: Reel[] = [
  { title: "Editorial reel", client: "InnovBorders", line: "Highlighted type, timed captions", palette: { bg: "#F3E7D6", ink: "#47126B", accent: "#FCA311" } },
  { title: "Launch explainers", client: "Zent", line: "Merchant dashboard, explained", format: "landscape", palette: { bg: "#0F1B2D", ink: "#E8F0FF", accent: "#4F8CFF" } },
  { title: "Vertical, in scenes", client: "Creator OS", line: "Rendered from React", palette: { bg: "#1B1030", ink: "#F3EEFF", accent: "#FF8A3D" } },
  { title: "Advocacy & training", client: "Beta Minds Africa", line: "Animation for campaigns", format: "landscape", palette: { bg: "#FDF0DA", ink: "#2B1A0E", accent: "#D9480F" } },
  { title: "AI on the timeline", client: "Creator practice", line: "Same edit, two tools", palette: { bg: "#DCCFFB", ink: "#1E0B3B", accent: "#6A2BE0" } },
  { title: "Programme motion", client: "Emerging Communities", line: "Incubation and NGO campaign films", format: "landscape", palette: { bg: "#10241C", ink: "#E6F5EC", accent: "#2FBF71" } },
];

/* Testimonials. These four are SAMPLES (sample: true shows a small "Sample" tag on the card).
   Replace them with real quotes, name, role and company exactly as each person approved,
   add a photo in /public/people/ if you have one, and delete `sample: true`. */
export const testimonials: Testimonial[] = [
  {
    quote: "Basco took our rough idea to a clickable prototype in a week, then built it. Fewer meetings, fewer handoffs, and the product looked like our brand from day one.",
    name: "Tolu A.",
    role: "Founder, e-commerce brand",
    sample: true,
  },
  {
    quote: "The dashboard finally made sense to our merchants. He sat with real users, cut what confused them and shipped the redesign with a launch video to match.",
    name: "Daniel K.",
    role: "Product manager, fintech",
    sample: true,
  },
  {
    quote: "Our programme content went from flat flyers to motion people actually shared. Clear, on time, and he explains design to non-designers better than anyone.",
    name: "Amaka O.",
    role: "Programme lead, non-profit",
    sample: true,
  },
  {
    quote: "Rare to find one person who can design the system, write the front-end and cut the reel. Working with him felt like adding a small studio to the team.",
    name: "Sarah M.",
    role: "Creative director, agency",
    sample: true,
  },
];

export const pillars: Pillar[] = [
  {
    name: "Design",
    line: "I shape products people understand on the first try.",
    skills: ["Product design & UI/UX", "Research & user flows", "Prototyping", "Design systems", "Brand & campaign design"],
    projects: ["daily-steeze", "getmontra", "innovborders"],
  },
  {
    name: "Build",
    line: "I turn the design into a working product myself.",
    skills: ["React & TypeScript", "Responsive interfaces", "Supabase, Vercel, Cloudflare", "AI-assisted development", "Auth & API integrations"],
    projects: ["apply-flow", "getmontra", "vephla-report-agent"],
  },
  {
    name: "Create",
    line: "I make the motion and video that tell people about it.",
    skills: ["Video editing", "Motion graphics", "Kinetic typography", "Remotion", "Social & launch content"],
    projects: ["creator-os", "innovborders", "vephla-university"],
  },
];

export const experience: Role[] = [
  { org: "Vephla Group", role: "Director of Design & Media", when: "Since 2024", what: "Lead design and media staff, map learner journeys, review prototypes and produce media." },
  { org: "Emerging Communities", role: "Lead Designer & Technical Lead", when: "Since 2021", what: "Visual strategy for incubation programmes and NGO campaigns. Designed Apply Flow." },
  { org: "Zent", role: "Product, Graphic & Motion Designer", when: "2025-2026", what: "Merchant dashboards for small businesses, plus launch explainers and campaign visuals." },
  { org: "Chuuse", role: "Product & Graphics Designer", when: "2021-2025", what: "A platform connecting early-career tech talent with employers, and client launches." },
  { org: "Fredacom", role: "Product Designer", when: "2023-2024", what: "Mapped requirements with product managers and refined navigation patterns." },
  { org: "Jubal Music", role: "Product Designer, remote", when: "2021-2022", what: "Concept to implementation, design reviews, stakeholder interviews and testing." },
  { org: "Basco Creative", role: "Independent practice", when: "Since 2016", what: "Freelance products, websites, identities and motion." },
];

export const tools: Record<string, string[]> = {
  Design: ["Figma", "Adobe XD", "Sketch", "Photoshop", "Illustrator"],
  Motion: ["After Effects", "Premiere Pro", "DaVinci Resolve", "CapCut", "Remotion"],
  Build: ["React", "TypeScript", "Next.js", "Vite", "Supabase", "Vercel", "Cloudflare", "Shopify", "WordPress"],
  AI: ["Claude Code", "Whisper", "FFmpeg"],
};

export const credits = [
  "Brands Mind Agency", "NAFA", "Beta Minds Africa", "Zcriptta", "Cosmo & Uni Services", "Cold Sylos", "Akure Tech Hub",
  "NextTED HQ", "Annikedel", "Ondo City Enterprise", "BF Wears", "Jakovie Energy", "Foremost Institute", "Brandsong",
];

/* Blog: drafts written from the project write-ups above. Edit freely. */
export const posts: Post[] = [
  {
    slug: "colour-first-shopping",
    title: "Colour First: How Shoppers Actually Find a Shirt",
    date: "Dec 9, 2026",
    tags: ["Ecommerce", "UX"],
    coverFrom: "daily-steeze",
    intro: "While designing Daily Steeze I noticed something simple: people remember the colour of a shirt before they remember its name. The store had to work the same way.",
    sections: [
      {
        heading: "The problem with dropdowns",
        body: [
          "Most stores show one card per product and hide the colours inside a dropdown on the product page. That makes sense for the database, not for the shopper.",
          "If you spotted the green one, you want to click the green one. Making people open a product to find out whether it comes in green adds a step for no reason.",
        ],
      },
      {
        heading: "One card per colour",
        body: [
          "The homepage shows one card per design, so it stays calm. The shop shows a card for every colourway, so browsing matches how people look.",
          "When you open a product, it opens on the colour you clicked, with matching photos. That colour stays selected through size selection and into the bag.",
        ],
      },
      {
        heading: "The other side of the screen",
        body: [
          "The same thinking carried into the staff tools. Stock is tracked per size, not per product, because that is what actually runs out.",
          "Guest checkout shows delivery totals before payment, so nobody meets a surprise at the last step.",
        ],
      },
    ],
  },
  {
    slug: "design-by-role",
    title: "Design by Role, Not by Page",
    date: "Dec 9, 2026",
    tags: ["Product", "Education"],
    coverFrom: "apply-flow",
    intro: "Apply Flow serves three groups at once: participants, programme staff and administrators. The trick was giving each of them only what they need.",
    sections: [
      {
        heading: "Same work, different screens",
        body: [
          "A learner submitting an assignment and the staff member grading it are working on the same thing. They just need very different views of it.",
          "So I started from roles instead of pages: what does this person need to see and do right now?",
        ],
      },
      {
        heading: "A small example: Birthday Studio",
        body: [
          "A coordinator sees members celebrating this month, with a flyer download beside each name. They sign in with their normal member login.",
          "They can use approved templates but cannot edit them. The brand stays consistent and the coordinator never has to open a design tool.",
        ],
      },
      {
        heading: "Why it keeps the system simple",
        body: [
          "Small, role-shaped views are easier to build, test and explain than one giant dashboard with permissions bolted on.",
          "Attendance, group comparisons and certificates all sit in the staff view, in the same flow as the learner’s submission.",
        ],
      },
    ],
  },
  {
    slug: "video-as-code",
    title: "Video as Code: Building Creator OS with Remotion",
    date: "Dec 9, 2026",
    tags: ["Motion", "Code"],
    coverFrom: "creator-os",
    intro: "Every new video used to start from an empty timeline. Creator OS is my attempt to stop rebuilding the same motion over and over.",
    sections: [
      {
        heading: "Scenes are components",
        body: [
          "A video is a sequence of scenes, and each scene is built from React components with props: a title, a caption style, a product shot.",
          "Change the copy or the brand colour, render again, and the motion stays consistent.",
        ],
      },
      {
        heading: "What the pipeline covers",
        body: [
          "Reusable animated components, scene-based composition, rendering, and a voice pipeline that generates voiceover and syncs it to scenes.",
          "I proved it out by rendering a multi-scene vertical video end to end.",
        ],
      },
      {
        heading: "Where it helps most",
        body: [
          "Repeatable formats: explainers, product updates and social cuts that share a structure. That is where code beats a blank timeline.",
        ],
      },
    ],
  },
  {
    slug: "ai-on-the-timeline",
    title: "Testing AI on a Real Edit",
    date: "Dec 9, 2026",
    tags: ["AI", "Video"],
    coverFrom: "innovborders",
    intro: "I’m interested in what AI can actually do on an editor’s timeline. My rule: start with a job I really need to do.",
    sections: [
      {
        heading: "Same input, side by side",
        body: [
          "When I compare tools I give them the same input, put the outputs next to each other, and say what I would keep or fix.",
          "A voiceover and a screen recording are usually enough to show the difference.",
        ],
      },
      {
        heading: "The tools in my workflow",
        body: [
          "Whisper for transcripts, FFmpeg for the heavy lifting, HyperFrames for motion and Kokoro for text to speech.",
        ],
      },
      {
        heading: "Where I still make the call",
        body: [
          "AI is fast at the first pass. Pacing, taste and what to cut are still decisions I make myself, and I show exactly where that happened.",
        ],
      },
    ],
  },
];
