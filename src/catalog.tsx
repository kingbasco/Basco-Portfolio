/* Built-in logos and icons the admin can pick from by name. Uploaded images can be used instead. */
import {
  BrainIcon,
  ChatsCircleIcon,
  CodeIcon,
  CompassToolIcon,
  CubeIcon,
  EnvelopeSimpleIcon,
  FilmSlateIcon,
  FlowArrowIcon,
  GlobeIcon,
  HandshakeIcon,
  LightbulbIcon,
  LinkedinLogoIcon,
  MagnifyingGlassIcon,
  PaintBrushIcon,
  PenNibIcon,
  RocketLaunchIcon,
  SparkleIcon,
  TargetIcon,
  TestTubeIcon,
  UsersThreeIcon,
  type Icon,
} from "@phosphor-icons/react";
import {
  siSanity,
  siLaravel,
  siAirtable,
  siAnthropic,
  siAstro,
  siAudacity,
  siBehance,
  siBlender,
  siCinema4d,
  siClaude,
  siClickup,
  siCloudflare,
  siCoreldraw,
  siCss,
  siCursor,
  siDavinciresolve,
  siDocker,
  siDribbble,
  siFacebook,
  siFigma,
  siFirebase,
  siFiverr,
  siFramer,
  siGimp,
  siGit,
  siGithub,
  siGooglegemini,
  siGsap,
  siHtml5,
  siInkscape,
  siInstagram,
  siJavascript,
  siJira,
  siKrita,
  siLinear,
  siLottiefiles,
  siMake,
  siMedium,
  siMiro,
  siMongodb,
  siNetlify,
  siNextdotjs,
  siNodedotjs,
  siNotion,
  siObsidian,
  siObsstudio,
  siPinterest,
  siPostgresql,
  siPostman,
  siPrisma,
  siPython,
  siReact,
  siRive,
  siShopify,
  siSketch,
  siSpotify,
  siStorybook,
  siStripe,
  siSupabase,
  siSvelte,
  siTailwindcss,
  siThreads,
  siThreedotjs,
  siTiktok,
  siTrello,
  siTypescript,
  siUpwork,
  siVercel,
  siVimeo,
  siVite,
  siVuedotjs,
  siWebflow,
  siWhatsapp,
  siWordpress,
  siX,
  siYoutube,
  siZapier,
} from "simple-icons";
import { adobeLogos } from "./adobeLogos";
import { extraLogos } from "./extraLogos";

export type Tool = { title: string; viewBox: string; body: string };
type SimpleIcon = { title: string; hex: string; path: string };

const fromSi = (i: SimpleIcon, title = i.title): Tool => {
  // near-black logos follow the text colour, so they stay visible in dark mode
  const [r, g, b] = [0, 2, 4].map((k) => parseInt(i.hex.slice(k, k + 2), 16));
  const mono = 0.299 * r + 0.587 * g + 0.114 * b < 60 || i.hex.toUpperCase() === "233A51";
  return { title, viewBox: "0 0 24 24", body: `<path d="${i.path}" fill="${mono ? "currentColor" : `#${i.hex}`}"/>` };
};
/* Monogram tiles for tools with no public logo in the icon sets used. */
const monogram = (title: string, letters: string, bg: string, fg: string): Tool => ({
  title,
  viewBox: "0 0 24 24",
  body: `<rect width="24" height="24" rx="5" fill="${bg}"/><text x="12" y="16" text-anchor="middle" font-family="Manrope Variable, sans-serif" font-weight="800" font-size="${letters.length > 2 ? 7 : 10}" fill="${fg}">${letters}</text>`,
});

const S: Record<string, SimpleIcon> = { siSanity, siLaravel, siAirtable, siAnthropic, siAstro, siAudacity, siBehance, siBlender, siCinema4d, siClaude, siClickup, siCloudflare, siCoreldraw, siCss, siCursor, siDavinciresolve, siDocker, siDribbble, siFacebook, siFigma, siFirebase, siFiverr, siFramer, siGimp, siGit, siGithub, siGooglegemini, siGsap, siHtml5, siInkscape, siInstagram, siJavascript, siJira, siKrita, siLinear, siLottiefiles, siMake, siMedium, siMiro, siMongodb, siNetlify, siNextdotjs, siNodedotjs, siNotion, siObsidian, siObsstudio, siPinterest, siPostgresql, siPostman, siPrisma, siPython, siReact, siRive, siShopify, siSketch, siSpotify, siStorybook, siStripe, siSupabase, siSvelte, siTailwindcss, siThreads, siThreedotjs, siTiktok, siTrello, siTypescript, siUpwork, siVercel, siVimeo, siVite, siVuedotjs, siWebflow, siWhatsapp, siWordpress, siX, siYoutube, siZapier };
const pick: [string, string?][] = [
  ["siFigma"], ["siSketch"], ["siFramer"], ["siWebflow"], ["siBlender"], ["siCinema4d", "Cinema 4D"], ["siDavinciresolve", "DaVinci Resolve"],
  ["siReact"], ["siTypescript", "TypeScript"], ["siJavascript", "JavaScript"], ["siHtml5", "HTML5"], ["siCss", "CSS"], ["siTailwindcss", "Tailwind CSS"],
  ["siVite"], ["siNextdotjs", "Next.js"], ["siVuedotjs", "Vue"], ["siSvelte"], ["siAstro"], ["siNodedotjs", "Node.js"], ["siPython"],
  ["siGsap", "GSAP"], ["siThreedotjs", "Three.js"], ["siLottiefiles", "LottieFiles"], ["siRive"],
  ["siGithub", "GitHub"], ["siGit"], ["siSupabase"], ["siFirebase"], ["siVercel"], ["siNetlify"], ["siCloudflare"], ["siDocker"],
  ["siPostgresql", "PostgreSQL"], ["siMongodb", "MongoDB"], ["siPrisma"], ["siStripe"], ["siShopify"], ["siWordpress", "WordPress"], ["siLaravel"], ["siSanity"],
  ["siClaude", "Claude Code"], ["siAnthropic"], ["siGooglegemini", "Gemini"], ["siCursor"],
  ["siNotion"], ["siObsidian"], ["siLinear"], ["siMiro"], ["siTrello"], ["siJira"], ["siClickup", "ClickUp"], ["siAirtable"], ["siZapier"], ["siMake"],
  ["siStorybook"], ["siPostman"], ["siCoreldraw", "CorelDRAW"], ["siInkscape"], ["siGimp", "GIMP"], ["siKrita"], ["siObsstudio", "OBS Studio"], ["siAudacity"],
];

export const toolCatalog: Record<string, Tool> = {};
for (const [key, title] of pick) {
  const icon = S[key];
  if (icon) {
    const t = fromSi(icon, title);
    toolCatalog[t.title] = t;
  }
}
for (const a of [...adobeLogos, ...extraLogos]) toolCatalog[a.title] = a;
Object.assign(toolCatalog, {
  Remotion: monogram("Remotion", "R", "#0B84F3", "#ffffff"),
  Canva: monogram("Canva", "Ca", "#7D2AE8", "#ffffff"),
  "Adobe XD": monogram("Adobe XD", "Xd", "#470137", "#FF61F6"),
  Spline: monogram("Spline", "Sp", "#1D1D1D", "#ffffff"),
  Whisper: monogram("Whisper", "W", "#10A37F", "#ffffff"),
  FFmpeg: monogram("FFmpeg", "ff", "#007808", "#ffffff"),
});
export const toolNames = Object.keys(toolCatalog).sort((a, b) => a.localeCompare(b));

/* Icons for the approach cards */
export const stepIcons: Record<string, Icon> = {
  lightbulb: LightbulbIcon,
  flow: FlowArrowIcon,
  brush: PaintBrushIcon,
  rocket: RocketLaunchIcon,
  search: MagnifyingGlassIcon,
  target: TargetIcon,
  pen: PenNibIcon,
  code: CodeIcon,
  film: FilmSlateIcon,
  test: TestTubeIcon,
  users: UsersThreeIcon,
  chat: ChatsCircleIcon,
  brain: BrainIcon,
  sparkle: SparkleIcon,
  cube: CubeIcon,
  compass: CompassToolIcon,
  handshake: HandshakeIcon,
};

/* Icons for the social cells in the footer */
const socialSi: Record<string, string> = {
  behance: "siBehance", github: "siGithub", instagram: "siInstagram", x: "siX", dribbble: "siDribbble", youtube: "siYoutube",
  tiktok: "siTiktok", upwork: "siUpwork", whatsapp: "siWhatsapp", medium: "siMedium", threads: "siThreads", facebook: "siFacebook",
  pinterest: "siPinterest", fiverr: "siFiverr", vimeo: "siVimeo", spotify: "siSpotify",
};
export const socialNames = [...Object.keys(socialSi), "linkedin", "email", "website"].sort();

export function SocialIcon({ name, className = "" }: { name: string; className?: string }) {
  const key = socialSi[name];
  if (key && S[key]) {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path d={S[key].path} fill="currentColor" />
      </svg>
    );
  }
  const P = name === "linkedin" ? LinkedinLogoIcon : name === "email" ? EnvelopeSimpleIcon : GlobeIcon;
  return <P weight="fill" className={className} aria-hidden="true" />;
}
